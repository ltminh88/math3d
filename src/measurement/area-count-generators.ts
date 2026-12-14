// KNTT T2 B51 (diện tích by counting 1 cm² squares, comparing two shapes).
// The named misconception is chu vi vs diện tích (cạnh 7 cm -> 28 vs 49) and cm vs cm².
// Split from area-generators.ts (Math plan Phase 5, seed-equal): the counting
// skills live here; the rect/square formula skills in area-square-generators.ts.

import type { GeoGenerator, Point } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene, unitChoiceStep } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { pickOptions } from './measurement-distractors';
import { AREA_CELLS, CELL_GRID } from './measurement-ranges';

/** A connected shape of `size` unit cells grown cell by cell inside the grid. */
export function cellShape(rng: Rng, size: number): Point[] {
  const key = (x: number, y: number) => `${x},${y}`;
  const start: Point = [randInt(rng, 0, CELL_GRID.w - 1), randInt(rng, 0, CELL_GRID.h - 1)];
  const cells: Point[] = [start];
  const taken = new Set([key(...start)]);
  while (cells.length < size) {
    const free = cells.flatMap(([x, y]) =>
      (
        [
          [x + 1, y],
          [x - 1, y],
          [x, y + 1],
          [x, y - 1],
        ] as Point[]
      ).filter(
        ([nx, ny]) =>
          nx >= 0 && ny >= 0 && nx < CELL_GRID.w && ny < CELL_GRID.h && !taken.has(key(nx, ny)),
      ),
    );
    const next = pick(rng, free);
    taken.add(key(...next));
    cells.push(next);
  }
  return cells;
}

export const cellsScene = (groups: { label: string; cells: Point[] }[]) =>
  scene({ kind: 'cells', groups }, 28);

const range = (tier: SkillTier) => AREA_CELLS[tier];

export const measAreaCount: GeoGenerator = (rng, tier) => {
  const [lo, hi] = range(tier);
  if (tier !== 3) {
    const cells = cellShape(rng, randInt(rng, lo, hi));
    const s = cellsScene([{ label: 'A', cells }]);
    if (tier === 1)
      return geoItem(
        'meas-area-count',
        tier,
        ref('areaCount'),
        [numberStep(ref('askArea'), cells.length)],
        s,
        'cm2',
      );
    const steps = [
      numberStep(ref('askCellCount'), cells.length),
      unitChoiceStep(rng, 'cm2', ['cm', 'mm']),
    ];
    return geoItem('meas-area-count', tier, ref('areaUnit'), steps, s, 'cm2');
  }
  const a = randInt(rng, lo, hi);
  const b = randInt(rng, 3, a - 1);
  const s = cellsScene([
    { label: 'A', cells: cellShape(rng, a) },
    { label: 'B', cells: cellShape(rng, b) },
  ]);
  const steps = [
    numberStep(ref('askAreaOf', { l: 'A' }), a),
    numberStep(ref('askAreaOf', { l: 'B' }), b),
    qtyChoiceStep(rng, ref('askAreaMore'), a - b, 'cm2', [
      { value: a + b, misconception: 'wrong-step' },
      { value: a, misconception: 'one-step-only' },
    ]),
  ];
  return geoItem('meas-area-count', tier, ref('areaDiff'), steps, s, 'cm2', [a, b, a - b]);
};

/** A shape of `size` cells in another arrangement than `other` (re-drawn until it differs). */
function differentShape(rng: Rng, size: number, other: Point[]): Point[] {
  const keyOf = (cells: readonly Point[]) =>
    cells
      .map(([x, y]) => `${x},${y}`)
      .sort()
      .join(';');
  const otherKey = keyOf(other);
  let shape = cellShape(rng, size);
  for (let i = 0; i < 20 && keyOf(shape) === otherKey; i++) shape = cellShape(rng, size);
  return shape;
}

/** B51 second skill: equal area in different arrangements (the first skill counts one shape). */
export const measAreaEqual: GeoGenerator = (rng, tier) => {
  const [lo, hi] = range(tier);
  const biggerOptions = (a: number, b: number) =>
    pickOptions(rng, [
      { label: ref('letter', { l: 'A' }), correct: a > b, misconception: 'wrong-step' },
      { label: ref('letter', { l: 'B' }), correct: b > a, misconception: 'wrong-step' },
      { label: ref('sameArea'), correct: a === b, misconception: 'near-miss' },
    ]);
  if (tier === 1) {
    const a = randInt(rng, lo, hi);
    const equal = rng() < 0.5;
    let b = equal ? a : randInt(rng, lo, hi);
    if (!equal && b === a) b = a === hi ? a - 1 : a + 1;
    const cellsA = cellShape(rng, a);
    const cellsB = equal ? differentShape(rng, b, cellsA) : cellShape(rng, b);
    const s = cellsScene([
      { label: 'A', cells: cellsA },
      { label: 'B', cells: cellsB },
    ]);
    const steps: ReasoningStep[] = [
      { kind: 'choice', prompt: ref('askBigger'), options: biggerOptions(a, b) },
    ];
    return geoItem('meas-area-equal', tier, ref('areaBigger'), steps, s, 'cm2');
  }
  if (tier === 2) {
    const a = randInt(rng, lo + 1, hi);
    const b = randInt(rng, lo, a - 1);
    const s = cellsScene([
      { label: 'A', cells: cellShape(rng, a) },
      { label: 'B', cells: cellShape(rng, b) },
    ]);
    return geoItem(
      'meas-area-equal',
      tier,
      ref('areaBiggerDiff'),
      [numberStep(ref('askAreaMore'), a - b)],
      s,
      'cm2',
    );
  }
  // Tier 3: the same count in two different arrangements -> verdict, then the count.
  const a = randInt(rng, lo, hi);
  const cellsA = cellShape(rng, a);
  const cellsB = differentShape(rng, a, cellsA);
  const s = cellsScene([
    { label: 'A', cells: cellsA },
    { label: 'B', cells: cellsB },
  ]);
  const steps: ReasoningStep[] = [
    { kind: 'choice', prompt: ref('askBigger'), options: biggerOptions(a, a) },
    numberStep(ref('askAreaEach'), a),
  ];
  return geoItem('meas-area-equal', tier, ref('areaEqual'), steps, s, 'cm2', [a]);
};
