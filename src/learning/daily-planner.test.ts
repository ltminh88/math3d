// Daily planner tests (phase 11): due ordering, no top-up, no repeats, determinism,
// empty pool, unlock. A day is built from a local date so the tests hold in any timezone.
import { describe, expect, it } from 'vitest';
import { dayNumber } from './daily-intervals';
import { DAILY_LENGTH, dailyUnlocked, pickDailyItems, planDailySet } from './daily-planner';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';

const dayMs = (y: number, m: number, d: number): number => new Date(y, m, d).getTime();
const TODAY = dayNumber(dayMs(2026, 10, 21));

const stat = (box: number, seenYmd: [number, number, number], attempts = 3): FactStat => ({
  ...newFactStat(),
  attempts,
  correct: attempts,
  box,
  lastSeenAt: dayMs(...seenYmd),
  lastSeenSession: 4,
});

const statsOf = (entries: Readonly<Record<string, FactStat>>): Record<FactKey, FactStat> =>
  entries as Record<FactKey, FactStat>;

describe('pickDailyItems', () => {
  it('picks due/weak first: lowest box, then oldest lastSeenAt', () => {
    const stats = statsOf({
      'mul:3x4': stat(1, [2026, 10, 20]),
      'mul:3x5': stat(2, [2026, 10, 19]),
      'mul:3x6': stat(1, [2026, 10, 19]),
      'mul:4x6': stat(4, [2026, 10, 10]),
      'mul:3x7': stat(3, [2026, 10, 21]),
      'mul:4x5': stat(4, [2026, 10, 21]),
      'mul:4x4': stat(5, [2026, 10, 1]),
    });
    // Due: 3x6 (box 1, 2d), 3x4 (box 1, 1d), 3x5 (box 2, 2d), 4x6 (box 4, 11d).
    // Not due: 3x7 (box 3), 4x5 (box 4) — both seen today, weakest first. Mastered: 4x4.
    expect(pickDailyItems({ stats, today: TODAY, seed: 7 })).toEqual([
      'mul:3x6',
      'mul:3x4',
      'mul:3x5',
      'mul:4x6',
      'mul:3x7',
      'mul:4x5',
      'mul:4x4',
    ]);
  });

  it('a fact seen today in box 1 is not due, but is still offered as weakest not-due', () => {
    const stats = statsOf({ 'mul:3x4': stat(1, [2026, 10, 21]) });
    expect(pickDailyItems({ stats, today: TODAY, seed: 5 })).toEqual(['mul:3x4']);
  });

  it('a fact seen yesterday in box 1 is due today', () => {
    const stats = statsOf({ 'mul:3x4': stat(1, [2026, 10, 20]) });
    expect(pickDailyItems({ stats, today: TODAY, seed: 5 })).toEqual(['mul:3x4']);
  });
});

describe('planDailySet', () => {
  it('never introduces an untaught fact and never repeats within a day', () => {
    const stats = statsOf({
      'mul:3x4': stat(1, [2026, 10, 20]),
      'mul:3x5': stat(1, [2026, 10, 20]),
      'mul:3x6': stat(1, [2026, 10, 20]),
      'mul:3x7': stat(1, [2026, 10, 20]),
      'mul:4x4': { ...newFactStat(), attempts: 0, box: 1, lastSeenAt: 0 },
    });
    const set = planDailySet({ stats, today: TODAY, seed: 3 });
    expect(set).toHaveLength(4);
    expect(new Set(set).size).toBe(4);
    expect(set).not.toContain('mul:4x4');
  });

  it('returns an empty set for an empty pool', () => {
    expect(planDailySet({ stats: {}, today: TODAY, seed: 1 })).toEqual([]);
  });

  it('is deterministic for (seed, today, stats) and caps at 15', () => {
    const stats = statsOf({
      'mul:3x4': stat(1, [2026, 10, 20]),
      'mul:3x5': stat(2, [2026, 10, 18]),
      'mul:3x6': stat(1, [2026, 10, 19]),
      'mul:3x7': stat(3, [2026, 10, 17]),
      'mul:4x4': stat(1, [2026, 10, 20]),
      'mul:4x5': stat(2, [2026, 10, 20]),
      'mul:4x6': stat(5, [2026, 10, 1]),
      'mul:4x7': stat(4, [2026, 10, 5]),
      'sk:wp-times-then-add': stat(2, [2026, 10, 18]),
      'sk:pattern-skip-count': stat(1, [2026, 10, 20]),
      'div:12/3': stat(1, [2026, 10, 19]),
      'div:20/4': stat(3, [2026, 10, 15]),
      'mul:5x4': stat(1, [2026, 10, 19]),
      'mul:5x5': stat(2, [2026, 10, 17]),
      'mul:5x6': stat(3, [2026, 10, 12]),
      'div:15/5': stat(1, [2026, 10, 20]),
    });
    const first = planDailySet({ stats, today: TODAY, seed: 11 });
    const second = planDailySet({ stats, today: TODAY, seed: 11 });
    expect(first).toEqual(second);
    expect(first).toHaveLength(DAILY_LENGTH);
    expect(new Set(first).size).toBe(DAILY_LENGTH);
  });

  it('a full pool plans 15: 9 due + 4 weakest not-due + 2 mastered (Q38)', () => {
    const entries: Record<string, FactStat> = {};
    // 12 due box-1 facts, seen Nov 5..16 (oldest first is the due order).
    const dueKeys = [2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => `mul:6x${m}`);
    dueKeys.push('mul:7x2', 'mul:7x3', 'mul:7x4');
    dueKeys.forEach((k, i) => {
      entries[k] = stat(1, [2026, 10, 5 + i]);
    });
    // 6 not-due facts: box 2 seen within 2 days, box 3 seen within 4 days.
    entries['mul:8x2'] = stat(2, [2026, 10, 20]);
    entries['mul:8x3'] = stat(2, [2026, 10, 21]);
    entries['mul:8x4'] = stat(3, [2026, 10, 18]);
    entries['mul:8x5'] = stat(3, [2026, 10, 19]);
    entries['mul:8x6'] = stat(3, [2026, 10, 20]);
    entries['mul:8x7'] = stat(3, [2026, 10, 21]);
    // 3 mastered box-5 facts, none due yet (16-day interval).
    entries['mul:9x2'] = stat(5, [2026, 10, 10]);
    entries['mul:9x3'] = stat(5, [2026, 10, 12]);
    entries['mul:9x4'] = stat(5, [2026, 10, 14]);
    const picked = pickDailyItems({ stats: statsOf(entries), today: TODAY, seed: 5 });
    expect(picked).toEqual([
      ...dueKeys.slice(0, 9),
      'mul:8x2',
      'mul:8x3',
      'mul:8x4',
      'mul:8x5',
      'mul:9x2',
      'mul:9x3',
    ]);
  });

  it('interleaves tables where avoidable: no two neighbours from the same table', () => {
    const entries: Record<string, FactStat> = {};
    // Multipliers that keep each fact in its own table group (FLUENCY_ORDER
    // puts 5 and 10 before 3 and 4, so 3x5 would group as 5): 8 + 8 keys, a
    // 15-item day can still alternate.
    const multipliers = [4, 6, 7, 8, 9, 11, 12, 13];
    for (const m of multipliers) entries[`mul:3x${m}`] = stat(1, [2026, 10, 20]);
    for (const m of multipliers) entries[`mul:4x${m}`] = stat(1, [2026, 10, 20]);
    const set = planDailySet({ stats: statsOf(entries), today: TODAY, seed: 9 });
    expect(set).toHaveLength(DAILY_LENGTH);
    const tableOf = (k: string): number => Number(k.split(':')[1]?.split('x')[0]);
    for (let i = 1; i < set.length; i++) {
      expect(tableOf(set[i] as string)).not.toBe(tableOf(set[i - 1] as string));
    }
  });
});

describe('focus mix (Phase 4A)', () => {
  // Weak focus skills (no `recent`: the seeded-stat fallback reads correct/attempts).
  const weakFocus = (id: string, correct: number, box: number): [FactKey, FactStat] => [
    `sk:${id}` as FactKey,
    { ...newFactStat(), attempts: 10, correct, box, lastSeenAt: dayMs(2026, 10, 20) },
  ];
  const focusStats = (): Record<FactKey, FactStat> => ({
    ...Object.fromEntries([
      weakFocus('add-sub-1000', 2, 1), // score 0.8
      weakFocus('meas-len-convert', 5, 2), // score 0.5
      weakFocus('add-sub-column', 8, 1), // score 0.2
      weakFocus('meas-ruler-read', 9, 3), // score 0.1
    ]),
    'mul:3x4': stat(1, [2026, 10, 19]),
    'mul:3x5': stat(2, [2026, 10, 18]),
    'mul:3x6': stat(1, [2026, 10, 18]),
    'mul:4x6': stat(4, [2026, 10, 10]),
    'mul:3x7': stat(3, [2026, 10, 21]),
    'mul:4x5': stat(4, [2026, 10, 21]),
    'mul:4x4': stat(5, [2026, 10, 1]),
  });

  it('a seeded weak profile gets 8 focus items (4 skills, 2 each), weakest first', () => {
    const picked = pickDailyItems({ stats: focusStats(), today: TODAY, seed: 7 });
    expect(picked).toEqual([
      'sk:add-sub-1000',
      'sk:meas-len-convert',
      'sk:add-sub-column',
      'sk:meas-ruler-read',
      'sk:add-sub-1000',
      'sk:meas-len-convert',
      'sk:add-sub-column',
      'sk:meas-ruler-read',
      // Review fills to 13 (9 focus + 4; the focus slots ran short): the due
      // facts weakest first, then the weakest not-due; 1 mastered; the spill.
      'mul:3x6',
      'mul:3x4',
      'mul:3x5',
      'mul:4x6',
      'mul:3x7',
      'mul:4x4',
      'mul:4x5',
    ]);
    expect(picked.filter((k) => k.startsWith('sk:'))).toHaveLength(8);
  });

  it('the interleaved set keeps 8 focus items', () => {
    const set = planDailySet({ stats: focusStats(), today: TODAY, seed: 7 });
    expect(set).toHaveLength(DAILY_LENGTH);
    expect(set.filter((k) => k.startsWith('sk:'))).toHaveLength(8);
  });

  it('is deterministic for (seed, today, stats)', () => {
    const input = { stats: focusStats(), today: TODAY, seed: 11 };
    expect(pickDailyItems(input)).toEqual(pickDailyItems(input));
  });

  it('fewer than 3 focus skills: exactly today’s set (regression guard)', () => {
    // Same pool as the first test plus two focus skills — hand-traced through
    // the old 6-due/3-weak/1-mastered rule (no ties in (box, lastSeenAt)).
    const stats = statsOf({
      'mul:3x4': stat(1, [2026, 10, 19]),
      'mul:3x5': stat(2, [2026, 10, 18]),
      'mul:3x6': stat(1, [2026, 10, 18]),
      'mul:4x6': stat(4, [2026, 10, 10]),
      'mul:3x7': stat(3, [2026, 10, 21]),
      'mul:4x5': stat(4, [2026, 10, 21]),
      'mul:4x4': stat(5, [2026, 10, 1]),
      'sk:add-sub-1000': stat(1, [2026, 10, 20]),
      'sk:meas-len-convert': stat(2, [2026, 10, 19]),
    });
    expect(pickDailyItems({ stats, today: TODAY, seed: 7 })).toEqual([
      'mul:3x6',
      'mul:3x4',
      'sk:add-sub-1000',
      'mul:3x5',
      'sk:meas-len-convert',
      'mul:4x6',
      'mul:3x7',
      'mul:4x5',
      'mul:4x4',
    ]);
  });

  it('no focus attempts: exactly today’s set', () => {
    const stats = statsOf({
      'mul:3x4': stat(1, [2026, 10, 20]),
      'mul:3x5': stat(2, [2026, 10, 19]),
      'mul:3x6': stat(1, [2026, 10, 19]),
      'mul:4x6': stat(4, [2026, 10, 10]),
      'mul:3x7': stat(3, [2026, 10, 21]),
      'mul:4x5': stat(4, [2026, 10, 21]),
      'mul:4x4': stat(5, [2026, 10, 1]),
    });
    expect(pickDailyItems({ stats, today: TODAY, seed: 7 })).toEqual([
      'mul:3x6',
      'mul:3x4',
      'mul:3x5',
      'mul:4x6',
      'mul:3x7',
      'mul:4x5',
      'mul:4x4',
    ]);
  });
});

describe('dailyUnlocked', () => {
  it('opens after field stage 1 (stars >= 1), not before', () => {
    expect(dailyUnlocked({})).toBe(false);
    expect(dailyUnlocked({ field: { stars: 0 } })).toBe(false);
    expect(dailyUnlocked({ field: { stars: 1 } })).toBe(true);
    expect(dailyUnlocked({ field: { stars: 3 } })).toBe(true);
  });
});

describe('English in daily practice (Phase 6)', () => {
  const enDue = statsOf({
    'sk:en-letters-a-d': stat(1, [2026, 10, 20]),
    'sk:en-words-a-d': stat(1, [2026, 10, 20]),
    'sk:en-topic-animals': stat(1, [2026, 10, 20]),
    'sk:en-pattern-this-is': stat(1, [2026, 10, 20]),
  });
  const mathDue = statsOf({
    'mul:3x4': stat(1, [2026, 10, 20]),
    'mul:3x5': stat(1, [2026, 10, 20]),
    'mul:3x6': stat(1, [2026, 10, 20]),
    'mul:3x7': stat(1, [2026, 10, 20]),
    'mul:4x4': stat(1, [2026, 10, 20]),
    'mul:4x5': stat(1, [2026, 10, 20]),
    'mul:4x6': stat(1, [2026, 10, 20]),
    'mul:4x7': stat(1, [2026, 10, 20]),
    'div:12/3': stat(1, [2026, 10, 20]),
    'div:20/4': stat(1, [2026, 10, 20]),
    'mul:5x4': stat(1, [2026, 10, 20]),
    'mul:5x5': stat(1, [2026, 10, 20]),
    'mul:5x6': stat(1, [2026, 10, 20]),
    'mul:5x7': stat(1, [2026, 10, 20]),
  });

  it('locked island (default and explicit): no English items', () => {
    const stats = statsOf({ ...enDue, ...mathDue });
    for (const input of [
      { stats, today: TODAY, seed: 7 },
      { stats, today: TODAY, seed: 7, islandUnlocked: false },
    ]) {
      const set = planDailySet(input);
      expect(set).not.toContain('sk:en-letters-a-d');
      expect(set).not.toContain('sk:en-words-a-d');
      expect(set).not.toContain('sk:en-topic-animals');
    }
  });

  it('unlocked island: at most 3 English items, the day stays full', () => {
    // 12 math + 4 English due: any 15 of the 16 hold at least 3 English, so
    // the cap (not the shuffle) decides the English count.
    const stats = statsOf({ ...enDue, ...mathDue });
    delete stats['mul:5x6'];
    delete stats['mul:5x7'];
    const set = planDailySet({ stats, today: TODAY, seed: 7, islandUnlocked: true });
    expect(set).toHaveLength(DAILY_LENGTH);
    expect(set.filter((k) => k.startsWith('sk:en-'))).toHaveLength(3);
  });

  it('3A: at most 1 trace item per day, the day stays full', () => {
    const stats = statsOf({
      'sk:en-trace-lower': stat(1, [2026, 10, 20]),
      'sk:en-trace-upper': stat(1, [2026, 10, 20]),
      ...mathDue,
    });
    let sawTrace = false;
    for (let seed = 1; seed <= 20; seed++) {
      const set = planDailySet({ stats, today: TODAY, seed, islandUnlocked: true });
      expect(set).toHaveLength(DAILY_LENGTH);
      const traced = set.filter((k) => k === 'sk:en-trace-lower' || k === 'sk:en-trace-upper');
      expect(traced.length).toBeLessThanOrEqual(1);
      if (traced.length === 1) sawTrace = true;
    }
    expect(sawTrace).toBe(true);
  });

  it('unlocked island with only English learned: the day is 3 items, all English', () => {
    const set = planDailySet({ stats: enDue, today: TODAY, seed: 7, islandUnlocked: true });
    expect(set).toHaveLength(3);
    expect(set.every((k) => k.startsWith('sk:en-'))).toBe(true);
  });

  it('an untaught English skill never appears, unlocked or not', () => {
    const stats = statsOf({
      'sk:en-letters-a-d': { ...newFactStat(), attempts: 0, box: 1, lastSeenAt: 0 },
      'mul:3x4': stat(1, [2026, 10, 20]),
    });
    expect(planDailySet({ stats, today: TODAY, seed: 7, islandUnlocked: true })).toEqual([
      'mul:3x4',
    ]);
  });

  it('R204: a playable English skill appears in the daily deck (3B skills are scheduled now)', () => {
    const stats = statsOf({
      'sk:en-initial-sound-match': stat(1, [2026, 10, 20]),
      'sk:en-look-read-answer': stat(1, [2026, 10, 20]),
      'mul:3x4': stat(1, [2026, 10, 20]),
    });
    // 3B filled the stage map, so both skills are playable: the deck holds
    // all three due items (it was ['mul:3x4'] while the skills had no stage map).
    expect(
      planDailySet({ stats, today: TODAY, seed: 7, islandUnlocked: true, lookUnlocked: true }),
    ).toEqual(['sk:en-look-read-answer', 'mul:3x4', 'sk:en-initial-sound-match']);
  });

  it('R204: playable English stats change the deck (included before the shuffle)', () => {
    const stats = statsOf({
      'sk:en-initial-sound-match': stat(1, [2026, 10, 20]),
      'sk:en-look-read-answer': stat(1, [2026, 10, 20]),
      ...mathDue,
    });
    const mathOnly = statsOf({ ...mathDue });
    // 3B filled the stage map, so both skills are playable: their stats join
    // the shuffle, and the deck differs from the math-only deck at every seed
    // (an English skill makes the cut at seeds 7 and 11).
    let sawEnglish = false;
    for (const seed of [7, 11, 23]) {
      const set = planDailySet({
        stats,
        today: TODAY,
        seed,
        islandUnlocked: true,
        lookUnlocked: true,
      });
      expect(set).not.toEqual(planDailySet({ stats: mathOnly, today: TODAY, seed }));
      if (set.some((k) => k.startsWith('sk:en-'))) sawEnglish = true;
    }
    expect(sawEnglish).toBe(true);
  });

  it('locked island: the deck equals the math-only deck (R114)', () => {
    // The English filter runs before the shuffle, so English stats on a locked
    // island cannot change the rng or the deck (was 158/2000 off main).
    const stats = statsOf({ ...enDue, ...mathDue });
    const mathOnly = statsOf({ ...mathDue });
    for (const seed of [7, 11, 23, 42]) {
      expect(planDailySet({ stats, today: TODAY, seed, islandUnlocked: false })).toEqual(
        planDailySet({ stats: mathOnly, today: TODAY, seed, islandUnlocked: false }),
      );
    }
  });

  it('is deterministic for (seed, today, stats, islandUnlocked)', () => {
    const stats = statsOf({ ...enDue, ...mathDue });
    const input = { stats, today: TODAY, seed: 11, islandUnlocked: true };
    expect(planDailySet(input)).toEqual(planDailySet(input));
  });
});

describe('Look 1 in daily practice (two-modes Phase 4)', () => {
  const lookDue = statsOf({
    'sk:en-look-u1-words': stat(1, [2026, 10, 20]),
    'sk:en-look-u1-pattern': stat(1, [2026, 10, 20]),
    'sk:en-look-phonics-initial': stat(1, [2026, 10, 20]),
  });
  const mathDue = statsOf({
    'mul:3x4': stat(1, [2026, 10, 20]),
    'mul:3x5': stat(1, [2026, 10, 20]),
    'mul:3x6': stat(1, [2026, 10, 20]),
    'mul:3x7': stat(1, [2026, 10, 20]),
    'mul:4x4': stat(1, [2026, 10, 20]),
    'mul:4x5': stat(1, [2026, 10, 20]),
    'mul:4x6': stat(1, [2026, 10, 20]),
    'mul:4x7': stat(1, [2026, 10, 20]),
    'div:12/3': stat(1, [2026, 10, 20]),
    'div:20/4': stat(1, [2026, 10, 20]),
    'mul:5x4': stat(1, [2026, 10, 20]),
    'mul:5x5': stat(1, [2026, 10, 20]),
    'mul:5x6': stat(1, [2026, 10, 20]),
    'mul:5x7': stat(1, [2026, 10, 20]),
  });
  const cecDue = statsOf({
    'sk:en-letters-a-d': stat(1, [2026, 10, 20]),
    'sk:en-words-a-d': stat(1, [2026, 10, 20]),
  });

  it('island open but Look locked: Look items stay out, CEC items stay in', () => {
    const stats = statsOf({ ...lookDue, ...cecDue, ...mathDue });
    const set = planDailySet({ stats, today: TODAY, seed: 7, islandUnlocked: true });
    expect(set).not.toContain('sk:en-look-u1-words');
    expect(set).not.toContain('sk:en-look-u1-pattern');
    expect(set).not.toContain('sk:en-look-phonics-initial');
    expect(set.filter((k) => k.startsWith('sk:en-look-'))).toHaveLength(0);
    // The two CEC skills are the only English keys the open island may serve;
    // the seed-7 draw picks at least one of them into the day (the cap is 3).
    const cec = set.filter((k) => k.startsWith('sk:en-') && !k.startsWith('sk:en-look-'));
    expect(cec.length).toBeGreaterThan(0);
    expect(cec.length).toBeLessThanOrEqual(2);
  });

  it('Look open but island locked: CEC items stay out, Look items stay in', () => {
    const stats = statsOf({ ...lookDue, ...cecDue, ...mathDue });
    const set = planDailySet({ stats, today: TODAY, seed: 7, lookUnlocked: true });
    expect(set).not.toContain('sk:en-letters-a-d');
    expect(set).not.toContain('sk:en-words-a-d');
    expect(set.filter((k) => k.startsWith('sk:en-look-')).length).toBeGreaterThan(0);
  });

  it('both gates open: English items (CEC + Look together) cap at 3', () => {
    const stats = statsOf({ ...lookDue, ...cecDue, ...mathDue });
    const set = planDailySet({
      stats,
      today: TODAY,
      seed: 7,
      islandUnlocked: true,
      lookUnlocked: true,
    });
    expect(set).toHaveLength(DAILY_LENGTH);
    expect(set.filter((k) => k.startsWith('sk:en-'))).toHaveLength(3);
  });

  it('both gates locked: the deck equals the math-only deck', () => {
    const stats = statsOf({ ...lookDue, ...cecDue, ...mathDue });
    const mathOnly = statsOf({ ...mathDue });
    for (const seed of [7, 11, 23]) {
      expect(planDailySet({ stats, today: TODAY, seed })).toEqual(
        planDailySet({ stats: mathOnly, today: TODAY, seed }),
      );
    }
  });
});
