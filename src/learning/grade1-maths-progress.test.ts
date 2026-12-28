// One row per grade-1 maths block the child has met: stages passed among the open ones, and
// the last ten first tries across the block's skills, newest skill first.
import { describe, expect, it } from 'vitest';
import { grade1MathsProgress } from './grade1-maths-progress';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';

const stat = (over: Partial<FactStat> = {}): FactStat => ({
  ...newFactStat(),
  attempts: 9,
  correct: 5,
  box: 2,
  lastSeenAt: 1000,
  ...over,
});

const READY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

describe('grade1MathsProgress', () => {
  it('is empty before any maths is played', () => {
    expect(grade1MathsProgress({ stageStars: [], factStats: {}, readyStages: READY })).toEqual([]);
  });

  it('counts passed open stages and the last ten first tries, newest skill first', () => {
    const rows = grade1MathsProgress({
      stageStars: [1, 0, 2],
      readyStages: READY,
      factStats: {
        // Newest: bits 1,1,0,1 from bit 0.
        'sk:g1-count-to-5': stat({ lastSeenAt: 3000, recent: 0b1011, recentCount: 4 }),
        // Older: only the first six of its bits are needed; they read 1,0,1,1,1,1.
        'sk:g1-count-to-10': stat({ lastSeenAt: 2000, recent: 0b111101, recentCount: 6 }),
        'sk:g1-more-less': stat({ lastSeenAt: 1000, recent: 0b1111111111, recentCount: 10 }),
      },
    });
    expect(rows).toEqual([
      { block: 1, passed: 2, stages: 6, recent: { tried: 10, correct: 3 + 5 } },
    ]);
  });

  it('hides a block not met yet and shows the one that was', () => {
    const rows = grade1MathsProgress({
      stageStars: [0, 0, 0, 0, 0, 0, 1],
      readyStages: READY,
      factStats: { 'sk:g1-join-groups': stat({ recent: 0b101, recentCount: 3 }) },
    });
    expect(rows).toEqual([{ block: 2, passed: 1, stages: 6, recent: { tried: 3, correct: 2 } }]);
  });

  it('shows only the stage count when stars came without a recent mask', () => {
    const rows = grade1MathsProgress({
      stageStars: [3, 2],
      readyStages: READY,
      factStats: { 'sk:g1-count-to-5': stat() },
    });
    expect(rows).toEqual([{ block: 1, passed: 2, stages: 6 }]);
  });

  it('does not count a star on a stage that is not open', () => {
    const rows = grade1MathsProgress({
      stageStars: [1, 0, 3],
      readyStages: [1, 2],
      factStats: {},
    });
    expect(rows).toEqual([{ block: 1, passed: 1, stages: 6 }]);
  });

  it('never counts more than the ten recorded first tries of one skill', () => {
    const rows = grade1MathsProgress({
      stageStars: [1],
      readyStages: READY,
      factStats: {
        'sk:g1-count-to-5': stat({ recent: 0b1111111111, recentCount: 20 }),
      },
    });
    expect(rows[0]?.recent).toEqual({ tried: 10, correct: 10 });
  });
});
