// Grade-1 Vietnamese in the daily set: only for the child who plays it, only skills that
// child has played, at most five of the fifteen; grade-1 maths keeps its seven and English
// fills the rest, so English never drops below three. The fourteen-day simulation with
// real questions drawn stands in ui/daily-viet1-fortnight.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { contentAccessFor } from './content-access';
import { dayNumber } from './daily-intervals';
import {
  DAILY_GRADE1_MATHS_MAX,
  DAILY_LENGTH,
  DAILY_VIET1_MAX,
  type PlanDailyInput,
  planDailySet,
} from './daily-planner';
import { DAILY_KEYS, statAt } from './daily-sets-before-grade1-maths-fixture';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { mulberry32, randInt, shuffle } from './seeded-rng';

// More skills than a day has room for, of each kind: the lists of the game may still be
// short (four Vietnamese stages written, the rest to come).
vi.mock('../grade1/grade1-skill-entries', async () => {
  const { entry } = await import('./skill-entry');
  const families = ['number', 'arithmetic', 'word-problem', 'geometry'] as const;
  return {
    GRADE1_ENTRIES: Array.from({ length: 12 }, (_, i) =>
      entry(`g1-skill-${i + 1}`, families[i % families.length] ?? 'number', []),
    ),
  };
});
vi.mock('../viet1/viet-skill-entries', async () => {
  const { entry } = await import('./skill-entry');
  const entries = Array.from({ length: 12 }, (_, i) => entry(`viet1-stage${i + 1}`, 'logic', []));
  return {
    VIET1_ENTRIES: entries,
    isVietSkill: (id: string) => entries.some((one) => one.id === id),
  };
});

type Stats = Record<FactKey, FactStat>;
const MATHS: readonly FactKey[] = Array.from({ length: 12 }, (_, i) => `sk:g1-skill-${i + 1}`);
const VIET: readonly FactKey[] = Array.from({ length: 12 }, (_, i) => `sk:viet1-stage${i + 1}`);
const ENGLISH = DAILY_KEYS.filter((key) => /^sk:en-(?!look)/.test(key) && !key.includes('trace'));
const isMaths = (key: FactKey): boolean => key.startsWith('sk:g1-');
const isViet = (key: FactKey): boolean => key.startsWith('sk:viet1-');
const isEnglish = (key: FactKey): boolean => key.startsWith('sk:en-');
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const dayMs = (offset: number): number => new Date(2026, 0, 1 + offset).getTime();
const TODAY = dayNumber(dayMs(0));

const statsFor = (keys: readonly FactKey[], place = (i: number): number => i): Stats =>
  Object.fromEntries(keys.map((key, i) => [key, statAt(place(i))]));
/** Weaker and longer unseen than anything else: first in line wherever it may stand. */
const urgent = (keys: readonly FactKey[]): Stats => statsFor(keys, () => 5);

const grade1 = (stats: Stats, seed: number, today = TODAY): PlanDailyInput => ({
  stats,
  today,
  seed,
  islandUnlocked: true,
  lookUnlocked: false,
  access: contentAccessFor('grade1'),
  grade1Maths: true,
  viet1: true,
});

describe('the daily set of a child without grade-1 Vietnamese behind them', () => {
  it('never takes a Vietnamese skill, whatever stats the profile holds', () => {
    const stats = { ...urgent(VIET), ...statsFor([...ENGLISH, ...MATHS]) };
    for (const seed of SEEDS) {
      const { viet1: _, ...unsaid } = grade1(stats, seed);
      expect(planDailySet(unsaid).filter(isViet)).toEqual([]);
      expect(planDailySet({ ...unsaid, viet1: false }).filter(isViet)).toEqual([]);
    }
  });

  it('leaves out a Vietnamese skill this version has no question for', () => {
    const stats = { ...urgent(['sk:viet1-stage99']), ...statsFor(ENGLISH) };
    for (const seed of SEEDS.slice(0, 20))
      expect(planDailySet(grade1(stats, seed))).not.toContain('sk:viet1-stage99');
  });

  it('only takes Vietnamese skills that were played', () => {
    const unplayed = Object.fromEntries(
      Object.entries(urgent(VIET)).map(([key, stat]) => [key, { ...stat, attempts: 0 }]),
    );
    expect(planDailySet(grade1(unplayed, 7))).toEqual([]);
  });
});

describe('the daily set of the child who plays grade-1 Vietnamese', () => {
  it('has five Vietnamese questions at most, seven maths at most, English fills the rest', () => {
    expect(DAILY_VIET1_MAX).toBe(5);
    for (const seed of SEEDS) {
      const rng = mulberry32(seed);
      const keys = [
        ...shuffle(rng, [...ENGLISH]),
        ...shuffle(rng, [...MATHS]),
        ...shuffle(rng, [...VIET]),
      ];
      const stats = statsFor(keys, () => randInt(rng, 0, 29));
      const set = planDailySet(grade1(stats, seed));
      expect(set).toHaveLength(DAILY_LENGTH);
      expect(new Set(set).size).toBe(DAILY_LENGTH);
      expect(set.filter(isViet).length).toBeLessThanOrEqual(DAILY_VIET1_MAX);
      expect(set.filter(isMaths).length).toBeLessThanOrEqual(DAILY_GRADE1_MATHS_MAX);
      expect(set.filter(isEnglish).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('takes the five Vietnamese skills that need it most', () => {
    const weakest = VIET.slice(3, 8);
    const others = VIET.filter((key) => !weakest.includes(key));
    const stats = {
      ...statsFor([...ENGLISH, ...MATHS]),
      ...statsFor(others, () => 3),
      ...urgent(weakest),
    };
    for (const seed of SEEDS.slice(0, 20))
      expect(planDailySet(grade1(stats, seed)).filter(isViet).sort()).toEqual([...weakest].sort());
  });

  it('is the same all day', () => {
    const input = grade1({ ...statsFor([...ENGLISH, ...MATHS]), ...urgent(VIET) }, 7);
    expect(planDailySet(input)).toEqual(planDailySet(input));
  });
});
