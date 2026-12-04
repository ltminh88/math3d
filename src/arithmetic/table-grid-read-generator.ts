// grid-read (Math plan Phase 8, B12, T3): a 4×4 slice of the times table — row
// numbers down the side, column numbers on top — with one inner cell hidden. The
// child finds the hidden product. The answer never shows in another cell of the
// slice. The wrong options mix neighbour cells (one row or one column off, tagged)
// with plausible values that are not printed in the slice (the next row or column
// just outside it, or row + column), so "pick the number missing from the grid"
// never singles out the answer.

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

/** Values a child might reach that are not printed in the slice: the product one
 *  row above or below the slice (same column), one column left or right of it
 *  (same row), or the row number plus the column number. */
function offSliceValues(g: GridSlice): number[] {
  const r = g.rows[g.row] as number;
  const c = g.cols[g.col] as number;
  const shown = new Set(g.rows.flatMap((rv) => g.cols.map((cv) => rv * cv)));
  const outer = (list: readonly number[]) => [(list[0] as number) - 1, (list[3] as number) + 1];
  const raw = [
    ...outer(g.rows)
      .filter((n) => n >= 1 && n <= 10)
      .map((n) => n * c),
    ...outer(g.cols)
      .filter((n) => n >= 1 && n <= 10)
      .map((n) => r * n),
    r + c,
  ];
  return raw.filter((v, i) => v > 0 && !shown.has(v) && raw.indexOf(v) === i);
}

export function gridRead(rng: Rng, tier: SkillTier): PracticeItem {
  const g = drawSlice(rng);
  const r = g.rows[g.row] as number;
  const c = g.cols[g.col] as number;
  const neighbours = shuffle(rng, [
    { value: (r - 1) * c, misconception: 'grid-wrong-row' as Misconception },
    { value: (r + 1) * c, misconception: 'grid-wrong-row' as Misconception },
    { value: r * (c - 1), misconception: 'grid-wrong-column' as Misconception },
    { value: r * (c + 1), misconception: 'grid-wrong-column' as Misconception },
  ]).filter((n, i, all) => all.findIndex((m) => m.value === n.value) === i);
  const off = shuffle(rng, offSliceValues(g)).map((value) => ({
    value,
    misconception: 'near-miss' as Misconception,
  }));
  const offCount = rng() < 0.5 ? 1 : 2;
  const candidates = [...off.slice(0, offCount), ...neighbours, ...off.slice(offCount)];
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
