// Grade-3 Vietnamese in the daily set: only for the child who plays it, never a reading
// stage, at most four of the fifteen, English at most three, so maths keeps at least
// eight; no two Vietnamese questions side by side. The fourteen-day simulation with real
// questions drawn stands in ui/daily-viet3-fortnight.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { contentAccessFor } from './content-access';
import { dayNumber } from './daily-intervals';
import {
  DAILY_ENGLISH_MAX,
  DAILY_LENGTH,
  DAILY_VIET3_MAX,
  type PlanDailyInput,
  planDailySet,
} from './daily-planner';
import { DAILY_KEYS, statAt } from './daily-sets-before-grade1-maths-fixture';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { mulberry32, randInt, shuffle } from './seeded-rng';

// More skills than a day has room for: only four stages are written today.
vi.mock('../viet3/viet3-skill-entries', async () => {
  const { entry } = await import('./skill-entry');
  return {
    VIET3_ENTRIES: Array.from({ length: 18 }, (_, i) => entry(`viet3-stage${i + 1}`, 'logic', [])),
  };
});

type Stats = Record<FactKey, FactStat>;
const VIET: readonly FactKey[] = Array.from({ length: 18 }, (_, i) => `sk:viet3-stage${i + 1}`);
const READING: readonly FactKey[] = [1, 5, 9, 13, 17].map((stage) => `sk:viet3-stage${stage}`);
const ENGLISH = DAILY_KEYS.filter((key) => /^sk:en-(?!look)/.test(key) && !key.includes('trace'));
const MATHS = DAILY_KEYS.filter((key) => !key.startsWith('sk:en-'));
const isViet = (key: FactKey): boolean => key.startsWith('sk:viet3-');
const isEnglish = (key: FactKey): boolean => key.startsWith('sk:en-');
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const dayMs = (offset: number): number => new Date(2026, 0, 1 + offset).getTime();
const TODAY = dayNumber(dayMs(0));

const statsFor = (keys: readonly FactKey[], place = (i: number): number => i): Stats =>
  Object.fromEntries(keys.map((key, i) => [key, statAt(place(i))]));
/** Weaker and longer unseen than anything else: first in line wherever it may stand. */
const urgent = (keys: readonly FactKey[]): Stats => statsFor(keys, () => 5);

const grade3 = (stats: Stats, seed: number, today = TODAY): PlanDailyInput => ({
  stats,
  today,
  seed,
  islandUnlocked: true,
  lookUnlocked: true,
  access: contentAccessFor('grade3'),
  viet3: true,
});

describe('the daily set of a child without grade-3 Vietnamese behind them', () => {
  it('never takes a Vietnamese skill, whatever stats the profile holds', () => {
    const stats = { ...urgent(VIET), ...statsFor([...ENGLISH, ...MATHS]) };
    for (const seed of SEEDS) {
      const { viet3: _, ...unsaid } = grade3(stats, seed);
      expect(planDailySet(unsaid).filter(isViet)).toEqual([]);
      expect(planDailySet({ ...unsaid, viet3: false }).filter(isViet)).toEqual([]);
    }
  });

  it('leaves out a Vietnamese skill this version has no question for', () => {
    const stats = { ...urgent(['sk:viet3-stage99']), ...statsFor([...ENGLISH, ...MATHS]) };
    for (const seed of SEEDS.slice(0, 20))
      expect(planDailySet(grade3(stats, seed))).not.toContain('sk:viet3-stage99');
  });

  it('never takes a reading stage, however urgent', () => {
    const stats = { ...urgent(READING), ...statsFor([...ENGLISH, ...MATHS]) };
    for (const seed of SEEDS) {
      const set = planDailySet(grade3(stats, seed));
      expect(set.filter((key) => READING.includes(key))).toEqual([]);
    }
  });
});

describe('the daily set of the child who plays grade-3 Vietnamese', () => {
  it('has four Vietnamese at most, three English at most, maths keeps eight', () => {
    expect(DAILY_VIET3_MAX).toBe(4);
    for (const seed of SEEDS) {
      const rng = mulberry32(seed);
      const keys = [
        ...shuffle(rng, [...ENGLISH]),
        ...shuffle(rng, [...MATHS]),
        ...shuffle(rng, [...VIET]),
      ];
      const stats = statsFor(keys, () => randInt(rng, 0, 29));
      const set = planDailySet(grade3(stats, seed));
      expect(set).toHaveLength(DAILY_LENGTH);
      expect(new Set(set).size).toBe(DAILY_LENGTH);
      expect(set.filter(isViet).length).toBeLessThanOrEqual(DAILY_VIET3_MAX);
      expect(set.filter(isEnglish).length).toBeLessThanOrEqual(DAILY_ENGLISH_MAX);
      expect(set.filter((key) => !isViet(key) && !isEnglish(key)).length).toBeGreaterThanOrEqual(8);
      for (let i = 1; i < set.length; i++)
        expect(isViet(set[i] as FactKey) && isViet(set[i - 1] as FactKey)).toBe(false);
    }
  });

  it('takes the four Vietnamese skills that need it most', () => {
    const weakest: readonly FactKey[] = [
      'sk:viet3-stage2',
      'sk:viet3-stage3',
      'sk:viet3-stage4',
      'sk:viet3-stage6',
    ];
    const others = VIET.filter((key) => !weakest.includes(key) && !READING.includes(key));
    const stats = {
      ...statsFor([...ENGLISH, ...MATHS]),
      ...statsFor(others, () => 3),
      ...urgent(weakest),
    };
    for (const seed of SEEDS.slice(0, 20))
      expect(planDailySet(grade3(stats, seed)).filter(isViet).sort()).toEqual([...weakest].sort());
  });

  it('is the same all day', () => {
    const input = grade3({ ...statsFor([...ENGLISH, ...MATHS]), ...urgent(VIET) }, 7);
    expect(planDailySet(input)).toEqual(planDailySet(input));
  });
});
