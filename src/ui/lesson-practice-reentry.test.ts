// Starting a lesson again before any attempt was recorded: the attempts total
// has not moved, so the start seed must, or the child gets the same 10 items.
import { describe, expect, it } from 'vitest';
import { planLessonRun } from '../learning/lesson-planner';
import { createRunStartSeeds } from '../learning/run-start-seed';
import { mulberry32 } from '../learning/seeded-rng';
import { lessonSeed, lessonStartSeed } from './lesson-practice';

describe('lessonStartSeed', () => {
  it('the first start keeps lessonSeed (a replay after a recorded round is unchanged)', () => {
    const seeds = createRunStartSeeds(null);
    expect(lessonStartSeed(25, 'p1', 0, seeds)).toBe(lessonSeed(25, 'p1', 0));
    expect(lessonStartSeed(25, 'p1', 6, seeds)).toBe(lessonSeed(25, 'p1', 6));
  });

  it('starting again with no attempt recorded changes the seed every time', () => {
    const seeds = createRunStartSeeds(null);
    const got = Array.from({ length: 5 }, () => lessonStartSeed(25, 'p1', 0, seeds));
    expect(new Set(got).size).toBe(5);
  });

  it('re-entries without a recorded attempt plan a different 10 items', () => {
    const seeds = createRunStartSeeds(null);
    const plans = Array.from({ length: 4 }, () =>
      planLessonRun(25, {}, mulberry32(lessonStartSeed(25, 'p1', 0, seeds))).join(','),
    );
    expect(plans[0]?.split(',')).toHaveLength(10);
    expect(new Set(plans).size).toBeGreaterThan(1);
  });
});
