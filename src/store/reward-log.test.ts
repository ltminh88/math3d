import { describe, expect, it } from 'vitest';
import {
  advancedEntry,
  appendRewardEntry,
  legacyEntryFromWeek,
  MAX_REWARD_LOG,
  mergeRewardLogs,
  nextStatus,
  parseRewardLog,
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
