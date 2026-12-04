import { describe, expect, it } from 'vitest';
import { contentAccessFor } from './content-access';
import { dayNumber } from './daily-intervals';
import { DAILY_ENGLISH_MAX, planDailySet } from './daily-planner';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';

const dayMs = (y: number, m: number, d: number): number => new Date(y, m, d).getTime();
const TODAY = dayNumber(dayMs(2026, 10, 21));
const seen = (box: number): FactStat => ({
  ...newFactStat(),
  attempts: 3,
  correct: 3,
  box,
  lastSeenAt: dayMs(2026, 10, 20),
  lastSeenSession: 4,
});

const CEC = [
  'sk:en-letters-a-d',
  'sk:en-words-a-d',
  'sk:en-topic-animals',
  'sk:en-pattern-this-is',
  'sk:en-trace-lower',
  'sk:en-trace-upper',
] as const;
const LOOK = ['sk:en-look-starter-colors', 'sk:en-look-read-answer', 'sk:en-look-trace'] as const;
const MATH = ['mul:3x4', 'mul:3x5', 'mul:4x6', 'div:12/3', 'div:20/4'] as const;

const stats = Object.fromEntries(
  [...CEC, ...LOOK, ...MATH].map((k, i) => [k, seen((i % 4) + 1)]),
) as Record<FactKey, FactStat>;
const open = { islandUnlocked: true, lookUnlocked: true };
const isCec = (k: string) => (CEC as readonly string[]).includes(k);

describe('daily planner by content access', () => {
  it('grade1 draws only CEC English items, more than the mixed-day cap', () => {
    let longest = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const set = planDailySet({
        stats,
        today: TODAY,
        seed,
        ...open,
        access: contentAccessFor('grade1'),
      });
      expect(set.length).toBeGreaterThan(0);
      expect(set.every(isCec)).toBe(true);
      expect(set.filter((k) => k.startsWith('sk:en-trace-')).length).toBeLessThanOrEqual(1);
      longest = Math.max(longest, set.length);
    }
    expect(longest).toBeGreaterThan(DAILY_ENGLISH_MAX);
  });

  it('grade1 gets no item when only math and Look were learned', () => {
    const noCec = Object.fromEntries(Object.entries(stats).filter(([k]) => !isCec(k))) as Record<
      FactKey,
      FactStat
    >;
    expect(
      planDailySet({
        stats: noCec,
        today: TODAY,
        seed: 7,
        ...open,
        access: contentAccessFor('grade1'),
      }),
    ).toEqual([]);
  });

  it('never picks a workbook-only skill, with or without an access rule', () => {
    const LWB = ['sk:en-lwb-true-false', 'sk:en-lwb-word-search'] as const;
    const withLwb = { ...stats, ...Object.fromEntries(LWB.map((k) => [k, seen(1)])) } as Record<
      FactKey,
      FactStat
    >;
    for (let seed = 1; seed <= 30; seed++) {
      const input = { stats: withLwb, today: TODAY, seed, ...open };
      for (const access of [undefined, contentAccessFor('grade3'), contentAccessFor('grade1')]) {
        const set = planDailySet({ ...input, access });
        expect(set.some((k) => k.startsWith('sk:en-lwb-'))).toBe(false);
      }
      expect(planDailySet(input)).toEqual(planDailySet({ ...input, stats }));
    }
  });

  it('grade3 plans exactly the set planned without an access rule', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const input = { stats, today: TODAY, seed, ...open };
      expect(planDailySet({ ...input, access: contentAccessFor('grade3') })).toEqual(
        planDailySet(input),
      );
    }
  });
});
