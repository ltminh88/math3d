// grid-read (Math plan Phase 8, B12, T3): a 4×4 slice of the times table — row
// numbers down the side, column numbers on top — with one inner cell hidden. The
// child finds the hidden product. The answer never shows in another cell of the
// slice, and every wrong option is the neighbour cell a child lands on when they
// slip one row or one column.

import { tableScene } from '../data/data-distractors';
import { type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { optionsFrom } from '../reasoning/reasoning-distractors';
import type { Misconception } from '../reasoning/reasoning-types';
import { arithmeticItem, ref } from './arithmetic-distractors';

interface GridSlice {
  readonly rows: readonly number[];
  readonly cols: readonly number[];
  readonly row: number;
  readonly col: number;
}

const run4 = (start: number): number[] => [start, start + 1, start + 2, start + 3];

const answerOf = (g: GridSlice): number => (g.rows[g.row] as number) * (g.cols[g.col] as number);

const answerShownElsewhere = (g: GridSlice): boolean =>
  g.rows.some((r, i) =>
    g.cols.some((c, j) => (i !== g.row || j !== g.col) && r * c === answerOf(g)),
  );

function drawSlice(rng: Rng): GridSlice {
  for (let t = 0; t < 50; t++) {
    const g: GridSlice = {
      rows: run4(randInt(rng, 2, 6)),
      cols: run4(randInt(rng, 1, 7)),
      row: randInt(rng, 1, 2),
      col: randInt(rng, 1, 2),
    };
    if (!answerShownElsewhere(g)) return g;
  }
  return { rows: run4(6), cols: run4(3), row: 1, col: 2 };
}

export function gridRead(rng: Rng, tier: SkillTier): PracticeItem {
  const g = drawSlice(rng);
  const r = g.rows[g.row] as number;
  const c = g.cols[g.col] as number;
  const neighbour = (value: number, misconception: Misconception) => ({ value, misconception });
  const candidates = shuffle(rng, [
    neighbour((r - 1) * c, 'grid-wrong-row'),
    neighbour((r + 1) * c, 'grid-wrong-row'),
    neighbour(r * (c - 1), 'grid-wrong-column'),
    neighbour(r * (c + 1), 'grid-wrong-column'),
  ]);
  const options = optionsFrom(rng, r * c, candidates, (v: number) => ref('num', { n: v }), 4);
  const cells = g.rows.map((rv, i) =>
    g.cols.map((cv, j) => (i === g.row && j === g.col ? null : rv * cv)),
  );
  const scene = tableScene(
    g.cols.map((cv) => `n:${cv}`),
    cells,
    g.rows.map((rv) => `n:${rv}`),
    { row: g.row, col: g.col },
  );
  return arithmeticItem(
    'table-facts-compare',
    tier,
    ref('gridReadStory'),
    [{ kind: 'choice', prompt: ref('askGridCell'), options }],
    [],
    scene,
  );
}
