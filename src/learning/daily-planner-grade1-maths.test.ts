// Grade-1 maths in the daily set: only for the child who plays it, only skills that child has
// played, at most seven of the fifteen, and mixed in among the English. Every other set stays the
// one it was, key for key.
import { describe, expect, it, vi } from 'vitest';
import { contentAccessFor } from './content-access';
import {
  DAILY_GRADE1_MATHS_MAX,
  DAILY_LENGTH,
  type PlanDailyInput,
  pickDailyItems,
  planDailySet,
} from './daily-planner';
import {
  DAILY_KEYS,
  DAILY_SEEDS,
  DAILY_TODAY,
  FOCUS_DAY_STATS,
  GRADE1_ENGLISH_SETS,
  GRADE3_FOCUS_SETS,
  GRADE3_PLAIN_SETS,
  PLAIN_DAY_STATS,
  statAt,
} from './daily-sets-before-grade1-maths-fixture';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { mulberry32, randInt, shuffle } from './seeded-rng';

// More skills than a day has room for, of several kinds: the list of the game may still be short.
vi.mock('../grade1/grade1-skill-entries', async () => {
  const { entry } = await import('./skill-entry');
  const families = ['number', 'arithmetic', 'word-problem', 'geometry'] as const;
  return {
    GRADE1_ENTRIES: Array.from({ length: 12 }, (_, i) =>
      entry(`g1-skill-${i + 1}`, families[i % families.length] ?? 'number', []),
    ),
  };
});

type Stats = Record<FactKey, FactStat>;
const MATHS: readonly FactKey[] = Array.from({ length: 12 }, (_, i) => `sk:g1-skill-${i + 1}`);
const ENGLISH = DAILY_KEYS.filter((key) => /^sk:en-(?!look)/.test(key));
const isMaths = (key: FactKey): boolean => key.startsWith('sk:g1-');
const isTrace = (key: FactKey): boolean => key.startsWith('sk:en-trace-');
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

const statsFor = (keys: readonly FactKey[], place = (i: number): number => i): Stats =>
  Object.fromEntries(keys.map((key, i) => [key, statAt(place(i))]));
/** Weaker and longer unseen than anything else: first in line wherever it may stand. */
const urgent = (keys: readonly FactKey[]): Stats => statsFor(keys, () => 5);

const grade1 = (stats: Stats, seed: number): PlanDailyInput => ({
  stats,
  today: DAILY_TODAY,
  seed,
  islandUnlocked: true,
  lookUnlocked: false,
  access: contentAccessFor('grade1'),
  grade1Maths: true,
});
const grade3 = (stats: Stats, seed: number): PlanDailyInput => ({
  stats,
  today: DAILY_TODAY,
  seed,
  islandUnlocked: true,
  lookUnlocked: true,
  access: contentAccessFor('grade3'),
  grade1Maths: false,
});
const planned = (inputFor: (seed: number) => PlanDailyInput): number[][] =>
  DAILY_SEEDS.map((seed) => planDailySet(inputFor(seed)).map((key) => DAILY_KEYS.indexOf(key)));

/** Lengths of the runs of maths keys that stand next to each other. */
const mathsRuns = (set: readonly FactKey[]): number[] =>
  set
    .map((key) => (isMaths(key) ? 'm' : ' '))
    .join('')
    .split(' ')
    .filter((run) => run !== '')
    .map((run) => run.length);

describe('the daily set of a child without grade-1 maths behind them', () => {
  it('is the one it was, for either child', () => {
    expect(planned((seed) => grade3(PLAIN_DAY_STATS, seed))).toEqual(GRADE3_PLAIN_SETS);
    expect(planned((seed) => grade3(FOCUS_DAY_STATS, seed))).toEqual(GRADE3_FOCUS_SETS);
    expect(planned((seed) => grade1(FOCUS_DAY_STATS, seed))).toEqual(GRADE1_ENGLISH_SETS);
  });

  it('is the one it was for a child who may not play it, whatever stats the profile holds', () => {
    const withMaths = (stats: Stats): Stats => ({ ...urgent(MATHS), ...stats });
    expect(planned((seed) => grade3(withMaths(PLAIN_DAY_STATS), seed))).toEqual(GRADE3_PLAIN_SETS);
    expect(planned((seed) => grade3(withMaths(FOCUS_DAY_STATS), seed))).toEqual(GRADE3_FOCUS_SETS);
    for (const access of [undefined, contentAccessFor('grade3'), contentAccessFor('grade1')]) {
      const { grade1Maths: _, ...unsaid } = grade3(withMaths({}), 7);
      expect(planDailySet({ ...unsaid, access })).toEqual([]);
    }
  });
});

describe('the daily set of the child who plays grade-1 maths', () => {
  const everyDay = (mathsKeys: number, englishKeys: number, look: (set: FactKey[]) => void) => {
    for (const seed of SEEDS) {
      // Boxes and days fall differently on every day: due, not due and mastered of both kinds.
      const rng = mulberry32(seed);
      const english = shuffle(
        rng,
        ENGLISH.filter((key) => !isTrace(key)),
      ).slice(0, englishKeys);
      const maths = shuffle(rng, MATHS).slice(0, mathsKeys);
      const stats = statsFor([...english, ...maths], () => randInt(rng, 0, 29));
      look(planDailySet(grade1(stats, seed)));
    }
  };

  it('has seven maths questions at most and is as long as the rest allows', () => {
    expect(DAILY_GRADE1_MATHS_MAX).toBe(7);
    for (const [maths, english, length] of [
      [12, 20, 15],
      [12, 8, 15],
      [12, 3, 10],
      [12, 0, 7],
      [4, 20, 15],
      [4, 5, 9],
    ] as const)
      everyDay(maths, english, (set) => {
        expect(set).toHaveLength(length);
        expect(new Set(set).size).toBe(length);
        expect(set.filter(isMaths).length).toBeLessThanOrEqual(DAILY_GRADE1_MATHS_MAX);
      });
  });

  it('takes the seven that need it most', () => {
    const weakest = MATHS.slice(3, 10);
    const others = MATHS.filter((key) => !weakest.includes(key));
    const stats = { ...statsFor(ENGLISH), ...statsFor(others, () => 3), ...urgent(weakest) };
    for (const seed of DAILY_SEEDS)
      expect(planDailySet(grade1(stats, seed)).filter(isMaths).sort()).toEqual([...weakest].sort());
  });

  it('mixes them in among the English, never as one block', () => {
    everyDay(12, 8, (set) => expect(Math.max(...mathsRuns(set))).toBe(1));
    everyDay(2, 20, (set) => expect(mathsRuns(set).every((run) => run === 1)).toBe(true));
    everyDay(12, 3, (set) => {
      expect(mathsRuns(set).length).toBeGreaterThanOrEqual(3);
      expect(Math.max(...mathsRuns(set))).toBeLessThanOrEqual(3);
    });
  });

  it('keeps to seven when the second tracing question gives its place away', () => {
    const traces = ENGLISH.filter(isTrace);
    const stats = { ...urgent([...traces, ...MATHS]), ...statsFor(ENGLISH.slice(0, 4)) };
    for (const seed of SEEDS) {
      const set = planDailySet(grade1(stats, seed));
      expect(set.filter(isTrace)).toHaveLength(1);
      expect(set.filter(isMaths)).toHaveLength(DAILY_GRADE1_MATHS_MAX);
      expect(set).toHaveLength(12);
    }
  });

  it('keeps to seven on a focus day too, and lets the focus skills go first', () => {
    const stats = { ...FOCUS_DAY_STATS, ...urgent(MATHS) };
    for (const seed of SEEDS) {
      const input = { ...grade3(stats, seed), access: undefined, grade1Maths: true };
      expect(pickDailyItems(input).slice(0, 8)).toEqual(
        pickDailyItems({ ...input, stats: FOCUS_DAY_STATS }).slice(0, 8),
      );
      const set = planDailySet(input);
      expect(set).toHaveLength(DAILY_LENGTH);
      expect(set.filter(isMaths).length).toBeLessThanOrEqual(DAILY_GRADE1_MATHS_MAX);
      expect(Math.max(...mathsRuns(set))).toBe(1);
    }
  });

  it('only takes skills that were played', () => {
    const unplayed = Object.fromEntries(
      Object.entries(urgent(MATHS)).map(([key, stat]) => [key, { ...stat, attempts: 0 }]),
    );
    expect(planDailySet(grade1(unplayed, 7))).toEqual([]);
    expect(planned((seed) => grade1({ ...unplayed, ...FOCUS_DAY_STATS }, seed))).toEqual(
      GRADE1_ENGLISH_SETS,
    );
  });

  it('leaves out a skill this version has no question for', () => {
    // Saved by a newer version of the game on the same device.
    const stats = { ...FOCUS_DAY_STATS, ...urgent(['sk:g1-not-here-yet']) };
    expect(planned((seed) => grade1(stats, seed))).toEqual(GRADE1_ENGLISH_SETS);
  });

  it('is the same all day', () => {
    const input = grade1({ ...statsFor(ENGLISH), ...urgent(MATHS) }, 7);
    expect(planDailySet(input)).toEqual(planDailySet(input));
  });
});
