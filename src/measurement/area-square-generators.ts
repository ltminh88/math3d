// KNTT T2 B52 (dài × rộng, cạnh × cạnh; the book's cut-corner cake 64 − 9 and
// "thẻ vuông gấp đôi thẻ đỏ" 18 × 2 = 36). Split from area-generators.ts
// (Math plan Phase 5, seed-equal): the rect/square formula skills live here;
// the counting skills in area-count-generators.ts.

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene, unitChoiceStep } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { AREA_SIDE_MAX } from './measurement-ranges';

const rectScene = (w: number, h: number, extra = {}) =>
  scene({
    kind: 'rect',
    width: w,
    height: h,
    unit: 'cm',
    showWidth: true,
    showHeight: true,
    ...extra,
  });

export const measAreaRect: GeoGenerator = (rng, tier) => {
  const a = randInt(rng, 3, AREA_SIDE_MAX);
  const b = randInt(rng, 2, a - 1);
  const area = a * b;
  if (tier === 3) {
    const c = randInt(rng, 1, b - 1);
    const steps = [
      numberStep(ref('askRectArea'), area),
      numberStep(ref('askCutArea'), c * c),
      qtyChoiceStep(rng, ref('askLeftArea'), area - c * c, 'cm2', [
        { value: area - c, misconception: 'wrong-step' },
        { value: area - 4 * c, misconception: 'perimeter-not-area' },
        { value: area, misconception: 'one-step-only' },
      ]),
    ];
    const story = ref('rectCut', { a, b, c });
    return geoItem('meas-area-rect', tier, story, steps, rectScene(a, b, { cut: c }), 'cm2', [
      area,
      c * c,
      area - c * c,
    ]);
  }
  const steps =
    tier === 1
      ? [numberStep(ref('askAreaRect'), area)]
      : [
          qtyChoiceStep(rng, ref('askAreaRectNum'), area, null, [
            { value: 2 * (a + b), misconception: 'perimeter-not-area' },
            { value: a + b, misconception: 'add-instead-of-times' },
          ]),
          unitChoiceStep(rng, 'cm2', ['cm', 'mm']),
        ];
  return geoItem('meas-area-rect', tier, ref('rectArea', { a, b }), steps, rectScene(a, b), 'cm2', [
    area,
  ]);
};

/** Rectangles a × b (a < b <= 10) whose double area is a square number <= 100. */
const DOUBLE_TO_SQUARE: readonly (readonly [number, number])[] = [
  [1, 2],
  [1, 8],
  [2, 4],
  [2, 9],
  [3, 6],
  [4, 8],
  [5, 10],
];

export const measAreaSquare: GeoGenerator = (rng, tier) => {
  if (tier === 3) {
    const [a, b] = pick(rng, DOUBLE_TO_SQUARE);
    const red = a * b;
    const side = Math.round(Math.sqrt(2 * red));
    // Phase 02: the same pair as a tile (7 pairs × 2 framings = 14 prompts).
    const tile = rng() < 0.5;
    const steps = [
      numberStep(ref(tile ? 'askRedTileArea' : 'askRedArea'), red),
      numberStep(ref(tile ? 'askYellowTileArea' : 'askYellowArea'), 2 * red),
      qtyChoiceStep(rng, ref(tile ? 'askYellowTileSide' : 'askYellowSide'), side, 'cm', [
        { value: red, misconception: 'one-step-only' },
        { value: (2 * red) / 4, misconception: 'area-not-perimeter' },
        { value: red / 2, misconception: 'wrong-step' },
      ]),
    ];
    const story = ref(tile ? 'squareFromRectTile' : 'squareFromRect', { a, b });
    return geoItem('meas-area-square', tier, story, steps, rectScene(b, a), 'cm', [
      red,
      2 * red,
      side,
    ]);
  }
  const s = randInt(rng, 2, AREA_SIDE_MAX);
  const area = s * s;
  // Phase 02: three framings of the same square (3 × 9 sides = 27 prompts).
  const storyKey = pick(rng, ['squareArea', 'squareAreaTile', 'squareAreaCard'] as const);
  const steps =
    tier === 1
      ? [numberStep(ref('askAreaSquare'), area)]
      : [
          qtyChoiceStep(rng, ref('askAreaSquareNum'), area, null, [
            { value: 4 * s, misconception: 'perimeter-not-area' },
            { value: 2 * s, misconception: 'square-times-two' },
          ]),
          unitChoiceStep(rng, 'cm2', ['cm', 'mm']),
        ];
  const sc = rectScene(s, s, { showHeight: false });
  return geoItem('meas-area-square', tier, ref(storyKey, { s }), steps, sc, 'cm2', [area]);
};
