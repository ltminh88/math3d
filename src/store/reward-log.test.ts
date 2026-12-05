import { describe, expect, it } from 'vitest';
import { REAL_REWARDS } from '../shop/real-rewards';
import {
  advancedEntry,
  appendRewardEntry,
  legacyEntryFromWeek,
  MAX_REWARD_LOG,
  mergeRewardLogs,
  nextStatus,
  parseRewardLog,
  REWARD_LOG_ID_PATTERN,
  type RewardLogEntry,
  rewardLogView,
} from './reward-log';

const T = Date.UTC(2026, 11, 1, 9);
const entry = (n: number, extra: Partial<RewardLogEntry> = {}): RewardLogEntry => ({
  entryId: `e-${n}`,
  rewardId: 'reward-gift-20k',
  at: T + n * 1000,
  status: 'pending',
  ...extra,
});

describe('reward log status', () => {
  it('moves one step at a time and stops at used', () => {
    expect(nextStatus('pending')).toBe('given');
    expect(nextStatus('given')).toBe('used');
    expect(nextStatus('used')).toBeUndefined();
  });

  it('stamps the step time, never before the earlier stamp (clock turned back)', () => {
    const given = advancedEntry(entry(1), T + 5000) as RewardLogEntry;
    expect(given).toEqual({ ...entry(1), status: 'given', givenAt: T + 5000 });
    const used = advancedEntry(given, T + 9000) as RewardLogEntry;
    expect(used).toEqual({ ...given, status: 'used', usedAt: T + 9000 });
    expect(advancedEntry(entry(1), T - 1)?.givenAt).toBe(entry(1).at);
    expect(advancedEntry(given, T)?.usedAt).toBe(T + 5000);
    expect(advancedEntry(used, T + 99999)).toBeUndefined();
  });
});

describe('appendRewardEntry', () => {
  it('keeps the newest first and at most 52 entries', () => {
    let log: RewardLogEntry[] = [];
    for (let n = 1; n <= MAX_REWARD_LOG + 3; n++) log = appendRewardEntry(log, entry(n));
    expect(MAX_REWARD_LOG).toBe(52);
    expect(log).toHaveLength(52);
    expect(log[0]?.entryId).toBe('e-55');
    expect(log.at(-1)?.entryId).toBe('e-4');
  });
});

describe('legacyEntryFromWeek', () => {
  const week = { week: 20787, rewardId: 'reward-mario-1h', at: T };

  it('turns an old-style purchase into a pending entry', () => {
    expect(legacyEntryFromWeek(week, [])).toEqual({
      entryId: 'legacy-20787',
      rewardId: 'reward-mario-1h',
      at: T,
      status: 'pending',
    });
  });

  it('is absent when the week has no detail, or the log already has the purchase', () => {
    expect(legacyEntryFromWeek(undefined, [])).toBeUndefined();
    expect(legacyEntryFromWeek({ week: 20787 }, [])).toBeUndefined();
    expect(legacyEntryFromWeek({ week: 20787, rewardId: 'x' }, [])).toBeUndefined();
    const logged = { ...entry(0), rewardId: 'reward-mario-1h', at: T };
    expect(legacyEntryFromWeek(week, [logged])).toBeUndefined();
    const advanced = { ...entry(9), entryId: 'legacy-20787', status: 'given' as const };
    expect(legacyEntryFromWeek(week, [{ ...advanced, givenAt: T + 9000 }])).toBeUndefined();
  });

  it('the view shows the stored log plus the virtual entry, newest first', () => {
    const stored = [entry(5)];
    expect(rewardLogView(stored, week).map((e) => e.entryId)).toEqual(['e-5', 'legacy-20787']);
    expect(rewardLogView(stored, undefined)).toEqual(stored);
  });
});

describe('mergeRewardLogs', () => {
  it('never lowers a status, and takes the stamps of the higher copy', () => {
    const device = [advancedEntry(entry(1), T + 5000) as RewardLogEntry, entry(2)];
    const code = [entry(1), advancedEntry(entry(2), T + 7000) as RewardLogEntry, entry(3)];
    const merged = mergeRewardLogs(device, code);
    expect(merged.map((e) => [e.entryId, e.status])).toEqual([
      ['e-3', 'pending'],
      ['e-2', 'given'],
      ['e-1', 'given'],
    ]);
    expect(merged.find((e) => e.entryId === 'e-2')?.givenAt).toBe(T + 7000);
    expect(merged.find((e) => e.entryId === 'e-1')?.givenAt).toBe(T + 5000);
  });

  it('keeps the device copy when the same id names another reward', () => {
    const code: RewardLogEntry = {
      ...entry(1),
      rewardId: 'reward-pokemon-coin',
      status: 'used',
      givenAt: T + 1000,
      usedAt: T + 2000,
    };
    const merged = mergeRewardLogs([entry(1)], [code]);
    expect(merged).toEqual([entry(1)]);
  });

  it('keeps the 52 newest', () => {
    const device = Array.from({ length: 40 }, (_, i) => entry(i));
    const code = Array.from({ length: 40 }, (_, i) => entry(i + 30));
    const merged = mergeRewardLogs(device, code);
    expect(merged).toHaveLength(52);
    expect(merged[0]?.entryId).toBe('e-69');
    expect(merged.at(-1)?.entryId).toBe('e-18');
  });
});

describe('parseRewardLog', () => {
  it('drops broken rows and keeps good ones', () => {
    const good = entry(1);
    const used = { ...entry(2), status: 'used', givenAt: T + 3000, usedAt: T + 4000 };
    const rows = [
      good,
      used,
      { ...entry(3), status: 'given' },
      { ...entry(4), status: 'lost' },
      { ...entry(5), entryId: 'Bad Id' },
      { ...entry(6), at: -1 },
      { ...entry(7), status: 'given', givenAt: T },
      { ...entry(1), rewardId: 'reward-mario-1h' },
      'junk',
      null,
    ];
    expect(parseRewardLog(rows)).toEqual([used, good]);
    expect(parseRewardLog(undefined)).toEqual([]);
    expect(parseRewardLog({ entryId: 'x' })).toEqual([]);
  });
});

describe('the 52-entry cap never drops an undelivered gift first', () => {
  const used = (n: number): RewardLogEntry => ({
    ...entry(n),
    status: 'used',
    givenAt: T + n * 1000,
    usedAt: T + n * 1000,
  });
  const given = (n: number): RewardLogEntry => ({
    ...entry(n),
    status: 'given',
    givenAt: T + n * 1000,
  });

  it('append drops the oldest used entry, not an older pending one', () => {
    const log = Array.from({ length: 52 }, (_, i) => used(i + 10));
    const out = appendRewardEntry([...log, entry(1)], entry(100));
    expect(out).toHaveLength(52);
    expect(out.map((e) => e.entryId)).toContain('e-1');
    expect(out.map((e) => e.entryId)).toContain('e-100');
    expect(out.map((e) => e.entryId)).not.toContain('e-10');
    expect(out.map((e) => e.entryId)).not.toContain('e-11');
  });

  it('drops used first, then given, oldest first; pending stays', () => {
    const log = [
      ...Array.from({ length: 20 }, (_, i) => entry(i)),
      ...Array.from({ length: 20 }, (_, i) => given(i + 100)),
      ...Array.from({ length: 20 }, (_, i) => used(i + 200)),
    ];
    const out = mergeRewardLogs(log, [entry(300)]);
    expect(out).toHaveLength(52);
    expect(out.filter((e) => e.status === 'pending')).toHaveLength(21);
    expect(out.filter((e) => e.status === 'given')).toHaveLength(20);
    expect(out.filter((e) => e.status === 'used').map((e) => e.entryId)).toEqual(
      Array.from({ length: 11 }, (_, i) => `e-${219 - i}`),
    );
    const moreGiven = mergeRewardLogs(
      Array.from({ length: 30 }, (_, i) => given(i)),
      Array.from({ length: 30 }, (_, i) => entry(i + 100)),
    );
    expect(moreGiven.filter((e) => e.status === 'pending')).toHaveLength(30);
    expect(moreGiven.filter((e) => e.status === 'given').at(-1)?.entryId).toBe('e-8');
  });

  it('every real reward id fits the log id grammar', () => {
    for (const reward of REAL_REWARDS) expect(reward.id).toMatch(REWARD_LOG_ID_PATTERN);
  });
});
