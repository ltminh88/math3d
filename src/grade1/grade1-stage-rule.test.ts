import { describe, expect, it } from 'vitest';
import { grade1StageOpen, stageBefore } from './grade1-stage-rule';

const everyStage = () => true;

describe('which stage of grade-1 maths a child may play', () => {
  it('opens the first stage of every block from the start', () => {
    for (const first of [1, 7, 13, 18, 22, 26]) {
      expect(grade1StageOpen(first, [], everyStage), `stage ${first}`).toBe(true);
    }
  });

  it('opens the next stage with one star on the one before', () => {
    expect(grade1StageOpen(2, [], everyStage)).toBe(false);
    expect(grade1StageOpen(2, [1], everyStage)).toBe(true);
    expect(grade1StageOpen(3, [1], everyStage)).toBe(false);
    expect(grade1StageOpen(9, [0, 0, 0, 0, 0, 0, 1, 1], everyStage)).toBe(true);
  });

  it('goes by the last ready stage before it where one in between is still being written', () => {
    const without8 = (stage: number) => stage !== 8;
    expect(stageBefore(9, without8)).toBe(7);
    expect(grade1StageOpen(9, [0, 0, 0, 0, 0, 0, 0], without8)).toBe(false);
    expect(grade1StageOpen(9, [0, 0, 0, 0, 0, 0, 1], without8)).toBe(true);
    const without7 = (stage: number) => stage !== 7;
    expect(stageBefore(8, without7)).toBeNull();
    expect(grade1StageOpen(8, [], without7)).toBe(true);
  });

  it('never shuts a stage again that a child has a star in', () => {
    // It was played while the one before it was still being written.
    expect(grade1StageOpen(9, [0, 0, 0, 0, 0, 0, 1, 0, 2], everyStage)).toBe(true);
  });

  it('never opens a stage that is not ready', () => {
    const upToSix = (stage: number) => stage <= 6;
    expect(grade1StageOpen(7, [1, 1, 1, 1, 1, 1], upToSix)).toBe(false);
    expect(grade1StageOpen(6, [1, 1, 1, 1, 1], upToSix)).toBe(true);
    expect(grade1StageOpen(1, [], () => false)).toBe(false);
  });
});
