// One row per grade-1 Vietnamese block the child has met: stages passed among the open
// ones, and the last ten first tries across the block's skills, newest skill first.
import { describe, expect, it } from 'vitest';
import { VIET1_STAGES } from '../levels/viet1/viet1-stages';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';
import { viet1Progress } from './viet1-progress';

const stat = (over: Partial<FactStat> = {}): FactStat => ({
  ...newFactStat(),
  attempts: 9,
  correct: 5,
  box: 2,
  lastSeenAt: 1000,
  ...over,
});

const READY = [1, 2, 3, 4];

describe('viet1Progress', () => {
  it('is empty before any Vietnamese is played', () => {
    expect(viet1Progress({ stageStars: [], factStats: {}, readyStages: READY })).toEqual([]);
  });

  it('counts passed open stages of the first block and the last ten first tries', () => {
    const rows = viet1Progress({
      stageStars: [3, 0, 2, 1],
      readyStages: READY,
      factStats: {
        // Newest: bits 1,1,0,1 from bit 0.
        'sk:viet1-stage1': stat({ lastSeenAt: 3000, recent: 0b1011, recentCount: 4 }),
        // Older: only the first six of its bits are needed; they read 1,0,1,1,1,1.
        'sk:viet1-stage3': stat({ lastSeenAt: 2000, recent: 0b111101, recentCount: 6 }),
        'sk:viet1-stage4': stat({ lastSeenAt: 1000, recent: 0b1111111111, recentCount: 10 }),
      },
    });
    expect(rows).toEqual([
      { block: 1, passed: 3, stages: 4, recent: { tried: 10, correct: 3 + 5 } },
    ]);
  });

  it('a block not in the stage table has no row yet', () => {
    const next = Math.max(...VIET1_STAGES.map(({ stage }) => stage)) + 1;
    const rows = viet1Progress({
      stageStars: [...Array.from({ length: next - 1 }, () => 0), 1],
      readyStages: Array.from({ length: next }, (_, at) => at + 1),
      factStats: { [`sk:viet1-stage${next}`]: stat({ recent: 0b101, recentCount: 3 }) },
    });
    expect(rows).toEqual([]);
  });

  it('does not count a star on a stage that is not open', () => {
    const rows = viet1Progress({
      stageStars: [1, 0, 3],
      readyStages: [1, 2],
      factStats: {},
    });
    expect(rows).toEqual([{ block: 1, passed: 1, stages: 4 }]);
  });

  it('shows only the stage count when stars came without a recent mask', () => {
    const rows = viet1Progress({
      stageStars: [3, 2],
      readyStages: READY,
      factStats: { 'sk:viet1-stage1': stat() },
    });
    expect(rows).toEqual([{ block: 1, passed: 2, stages: 4 }]);
  });
});
