// A column addition with no "Có nhớ 1 không?" step (grade 1, where no column
// carries): the gold band moves to the tens after the ones digit is typed,
// instead of standing on the ones for both steps.
import { describe, expect, it } from 'vitest';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { ColumnCalcScene } from './column-calc-scene-types';
import { columnSceneAfter } from './column-scene-progress';

const scene: ColumnCalcScene = {
  kind: 'column-calc',
  op: '+',
  top: 35,
  bottom: 24,
  filled: [],
  carries: [],
  focusCol: 0,
};
const steps: ReasoningStep[] = [
  { kind: 'number', prompt: { key: 'resultOnes' }, answer: 9 },
  { kind: 'number', prompt: { key: 'resultTens' }, answer: 5 },
];

describe('a column addition with no carry question', () => {
  it('moves the band to the tens after the ones digit', () => {
    expect(columnSceneAfter(scene, steps, 0).focusCol).toBe(0);
    const afterOnes = columnSceneAfter(scene, steps, 1);
    expect(afterOnes.filled).toEqual([9]);
    expect(afterOnes.focusCol).toBe(1);
    const afterTens = columnSceneAfter(scene, steps, 2);
    expect(afterTens.filled).toEqual([9, 5]);
    expect(afterTens.focusCol).toBeNull();
  });
});
