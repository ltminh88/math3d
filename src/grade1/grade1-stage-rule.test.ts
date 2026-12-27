import { describe, expect, it } from 'vitest';
import { grade1StageOpen } from './grade1-stage-rule';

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

  it('never opens a stage that is not ready', () => {
    const upToSix = (stage: number) => stage <= 6;
    expect(grade1StageOpen(7, [1, 1, 1, 1, 1, 1], upToSix)).toBe(false);
    expect(grade1StageOpen(6, [1, 1, 1, 1, 1], upToSix)).toBe(true);
    expect(grade1StageOpen(1, [])).toBe(false);
  });
});
