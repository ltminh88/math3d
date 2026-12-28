// The nine focus places of a grade-3 day belong to focus skills that are due: a focus skill
// seen too recently for its box keeps no place, however weak it is. A pool too small to fill
// the day without them keeps the old day, focus skills and all.
import { describe, expect, it } from 'vitest';
import { dayNumber } from './daily-intervals';
import { DAILY_LENGTH, pickDailyItems } from './daily-planner';
import type { FactKey } from './fact-key';
import { isFocusSkillKey } from './focus-skills';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';

const dayMs = (daysAgo: number): number => new Date(2026, 10, 21 - daysAgo).getTime();
const TODAY = dayNumber(dayMs(0));

const stat = (box: number, daysAgo: number): FactStat => ({
  ...newFactStat(),
  attempts: 3,
  correct: 1,
  box,
  lastSeenAt: dayMs(daysAgo),
  lastSeenSession: 4,
});

const FOCUS: readonly FactKey[] = [
  'sk:add-sub-1000',
  'sk:meas-len-convert',
  'sk:add-sub-column',
  'sk:meas-ruler-read',
];
const OTHERS: readonly FactKey[] = Array.from({ length: 20 }, (_, i) => `mul:2x${i + 2}`);

const statsOf = (focus: FactStat, others: readonly FactKey[]): Record<FactKey, FactStat> => ({
  ...Object.fromEntries(others.map((key) => [key, stat(2, 10)])),
  ...Object.fromEntries(FOCUS.map((key) => [key, focus])),
});

const picked = (stats: Record<FactKey, FactStat>): FactKey[] =>
  pickDailyItems({ stats, today: TODAY, seed: 7, islandUnlocked: true, lookUnlocked: true });

describe('the focus places of the daily set', () => {
  it('go to no focus skill that is not due, when the day fills without them', () => {
    // Weak (box 1) but seen today: not due until tomorrow.
    const set = picked(statsOf(stat(1, 0), OTHERS));
    expect(set).toHaveLength(DAILY_LENGTH);
    expect(set.filter(isFocusSkillKey)).toEqual([]);
  });

  it('still put due focus skills first, twice each', () => {
    const set = picked(statsOf(stat(1, 10), OTHERS));
    expect(set.slice(0, 8).filter(isFocusSkillKey)).toHaveLength(8);
    for (const key of FOCUS) expect(set.filter((one) => one === key)).toHaveLength(2);
  });

  it('stay as they were under fifteen skills, due or not', () => {
    const set = picked(statsOf(stat(1, 0), OTHERS.slice(0, 10)));
    expect(set.slice(0, 8).filter(isFocusSkillKey)).toHaveLength(8);
  });
});
