// The column picture follows the child: each answered digit is written under the rule,
// each confirmed regroup leaves its mark, and the gold band stands on the column the
// question on screen is about. Nothing the child has not answered yet is ever drawn.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { itemForSkill } from '../practice/item-for-skill';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { buildColumnSteps, columnsOf } from './add-sub-column-steps';
import type { ColumnCalcScene } from './column-calc-scene-types';
import { columnSceneAfter } from './column-scene-progress';

const plain = (op: '+' | '−', top: number, bottom: number): ColumnCalcScene => ({
  kind: 'column-calc',
  op,
  top,
  bottom,
  filled: [],
  carries: [],
  focusCol: 0,
});

/** What the picture shows after each number of answered steps. */
const story = (op: '+' | '−', top: number, bottom: number) => {
  const steps = buildColumnSteps(top, bottom, op);
  return Array.from({ length: steps.length + 1 }, (_, done) => {
    const { filled, carries, focusCol } = columnSceneAfter(plain(op, top, bottom), steps, done);
    return { filled, carries, focusCol };
  });
};

describe('column picture after each answered step', () => {
  it('addition: the band waits on the column until its carry is answered', () => {
    expect(story('+', 385, 247)).toEqual([
      { filled: [], carries: [], focusCol: 0 },
      { filled: [2], carries: [], focusCol: 0 },
      { filled: [2], carries: [1], focusCol: 1 },
      { filled: [2, 3], carries: [1], focusCol: 1 },
      { filled: [2, 3], carries: [1, 1], focusCol: 2 },
      { filled: [2, 3, 6], carries: [1, 1], focusCol: null },
    ]);
  });

  it('subtraction: the borrow is asked first, the band moves on after the digit', () => {
    expect(story('−', 403, 158)).toEqual([
      { filled: [], carries: [], focusCol: 0 },
      { filled: [], carries: [1], focusCol: 0 },
      { filled: [5], carries: [1], focusCol: 1 },
      { filled: [5], carries: [1, 1], focusCol: 1 },
      { filled: [5, 4], carries: [1, 1], focusCol: 2 },
      { filled: [5, 4, 2], carries: [1, 1], focusCol: null },
    ]);
  });

  it('a column that does not regroup leaves no mark', () => {
    expect(story('+', 421, 316).map((s) => s.carries)).toEqual([[], [], [0], [0], [0, 0], [0, 0]]);
  });

  it('missing digits: each answer replaces its question mark, the band goes to the next', () => {
    const scene: ColumnCalcScene = {
      ...plain('+', 385, 247),
      filled: [2, 3, 6],
      focusCol: 0,
      hidden: [
        { row: 'bottom', col: 0 },
        { row: 'result', col: 2 },
      ],
    };
    const steps = [7, 6].map((answer) => ({
      kind: 'number' as const,
      prompt: { key: 'askMissingDigitOnes', params: {} },
      answer,
    }));
    expect(columnSceneAfter(scene, steps, 0)).toEqual(scene);
    expect(columnSceneAfter(scene, steps, 1)).toEqual({
      ...scene,
      hidden: [{ row: 'result', col: 2 }],
      focusCol: 2,
    });
    expect(columnSceneAfter(scene, steps, 2)).toEqual({ ...scene, hidden: [], focusCol: null });
  });

  it('a worked sum to check keeps its row as shown', () => {
    const scene: ColumnCalcScene = { ...plain('−', 403, 158), buggy: [5, 5, 3] };
    expect(columnSceneAfter(scene, [], 0)).toBe(scene);
    expect(columnSceneAfter(scene, [], 1)).toBe(scene);
  });

  it('every generated column sum ends with its own result and carries', () => {
    const seen = new Set<string>();
    for (const skill of ['add-sub-column', 'add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'])
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 60; seed++) {
          const item = itemForSkill(skill, mulberry32(seed), tier);
          const scene = item.scene as ColumnCalcScene | undefined;
          if (scene?.kind !== 'column-calc' || scene.buggy || scene.hidden) continue;
          const steps = playableSteps(item);
          const last = columnSceneAfter(scene, steps, steps.length);
          const { top, bottom, op } = scene;
          const written = Number([...last.filled].reverse().join(''));
          expect(written, `${skill} T${tier} seed ${seed}`).toBe(
            op === '+' ? top + bottom : top - bottom,
          );
          expect(last.carries).toEqual(
            columnsOf(top, bottom, op)
              .slice(0, -1)
              .map((c) => (c.carryOut ? 1 : 0)),
          );
          seen.add(`${skill} ${op}`);
        }
    expect([...seen].sort()).toEqual([
      'add-4digit +',
      'add-5digit +',
      'add-sub-column +',
      'add-sub-column −',
      'sub-4digit −',
      'sub-5digit −',
    ]);
  });
});
