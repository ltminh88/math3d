// Stage blocks (expansion Phase 2A, pure): one block per stage-plan group,
// the current block holding `nextStage`, counts from the same gate the run
// reads. Covers today's 8 legacy stages and the future 49/52 appends.
import { describe, expect, it } from 'vitest';
import { groupStages } from './stage-blocks';

describe('groupStages', () => {
  it('groups the 8 legacy stages into one open block', () => {
    const blocks = groupStages(8, [1], { stages: 8, stageStars: [] });
    expect(blocks).toEqual([{ from: 1, to: 8, passed: 0, stars: 0, open: true }]);
  });

  it('counts passed stages and stars inside the block', () => {
    const blocks = groupStages(8, [1], { stages: 8, stageStars: [2, 1] });
    expect(blocks).toEqual([{ from: 1, to: 8, passed: 2, stars: 3, open: true }]);
  });

  it('opens the block holding nextStage, not the first block', () => {
    const blocks = groupStages(
      14,
      [1, 9],
      { stages: 14, stageStars: [2, 2, 2, 2, 2, 2, 2, 2], legacyStages: 8, unlockStars: 2 },
    );
    expect(blocks).toEqual([
      { from: 1, to: 8, passed: 8, stars: 16, open: false },
      { from: 9, to: 14, passed: 0, stars: 0, open: true },
    ]);
  });

  it('keeps a locked stage 10 in the current block under the 2-star gate', () => {
    // Stage 9 done with 1 star, so stage 10 needs 2 on stage 9 and stays locked;
    // nextStage is 10, so its block is the open one.
    const blocks = groupStages(
      14,
      [1, 9],
      {
        stages: 14,
        stageStars: [2, 2, 2, 2, 2, 2, 2, 2, 1],
        legacyStages: 8,
        unlockStars: 2,
      },
    );
    expect(blocks[1]).toMatchObject({ from: 9, to: 14, passed: 1, stars: 1, open: true });
  });

  it('grandfather: a starred later stage stays completed and opens block 0', () => {
    const blocks = groupStages(
      14,
      [1, 9],
      {
        stages: 14,
        stageStars: [0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
        legacyStages: 8,
        unlockStars: 2,
      },
    );
    expect(blocks[1]).toMatchObject({ from: 9, to: 14, passed: 1, stars: 2, open: false });
    expect(blocks[0]).toMatchObject({ from: 1, to: 8, passed: 0, stars: 0, open: true });
  });

  it('all done replays the last stage, so the last block is open', () => {
    const blocks = groupStages(
      14,
      [1, 9],
      { stages: 14, stageStars: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2] },
    );
    expect(blocks[1]).toMatchObject({ open: true });
    expect(blocks[0]).toMatchObject({ open: false });
  });

  it('covers a 49-stage CEC append (7 blocks, current in the middle)', () => {
    const stars = [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
    const blocks = groupStages(
      49,
      [1, 9, 15, 22, 29, 36, 43],
      { stages: 49, stageStars: stars, legacyStages: 8, unlockStars: 2 },
    );
    expect(blocks).toHaveLength(7);
    expect(blocks.map((b) => [b.from, b.to])).toEqual([
      [1, 8],
      [9, 14],
      [15, 21],
      [22, 28],
      [29, 35],
      [36, 42],
      [43, 49],
    ]);
    // 21 stages done: next is 22, so block [22, 28] is the open one.
    expect(blocks.map((b) => b.open)).toEqual([false, false, false, true, false, false, false]);
    expect(blocks[2]).toMatchObject({ passed: 7, stars: 14 });
  });

  it('covers a 52-stage Look append (2-unit blocks)', () => {
    const starts = Array.from({ length: 26 }, (_, i) => 1 + i * 2);
    const blocks = groupStages(
      52,
      starts,
      { stages: 52, stageStars: [2, 2, 2, 2, 2], legacyStages: 8, unlockStars: 2 },
    );
    expect(blocks).toHaveLength(26);
    expect(blocks[0]).toEqual({ from: 1, to: 2, passed: 2, stars: 4, open: false });
    expect(blocks[2]).toEqual({ from: 5, to: 6, passed: 1, stars: 2, open: true });
  });

  it('normalises starts: empty, unsorted, duplicated, out of range', () => {
    expect(groupStages(8, [], { stages: 8, stageStars: [] })).toEqual([
      { from: 1, to: 8, passed: 0, stars: 0, open: true },
    ]);
    expect(
      groupStages(14, [9, 1, 9, 99, 0], { stages: 14, stageStars: [] }),
    ).toEqual([
      { from: 1, to: 8, passed: 0, stars: 0, open: true },
      { from: 9, to: 14, passed: 0, stars: 0, open: false },
    ]);
    expect(groupStages(0, [1], { stages: 0, stageStars: [] })).toEqual([]);
  });
});
