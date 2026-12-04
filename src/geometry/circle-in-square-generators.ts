// A circle that fits in a square (Math plan Phase 11, KNTT T1 B22 via B17): it touches all four
// sides, so a side of the square is as long as the diameter (two radii). Tier 2 asks the
// diameter from the side or the side from the radius; tier 3 asks the diameter, then the radius.
// The key mistake (radius for diameter, or the other way) is always offered; the other wrong
// values sit above or below the answer at random.
import { randInt } from '../learning/seeded-rng';
import type { Candidate } from '../reasoning/reasoning-distractors';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { Misconception } from '../reasoning/reasoning-types';
import type { GeoGenerator } from './geo-scene-types';
import { geoItem, qtyChoiceStep, scene, spreadCandidates } from './geometry-distractors';

const SQUARE = ['A', 'B', 'C', 'D'];

const c = (value: number, misconception: Misconception = 'near-miss'): Candidate<number> => ({
  value,
  misconception,
});

const circleScene = (radius: number, diameter: boolean) =>
  scene({
    kind: 'circle',
    radius,
    points: [
      { label: 'O', angleDeg: null },
      ...(diameter ? [{ label: 'M', angleDeg: 180 }] : []),
      { label: 'N', angleDeg: 0 },
    ],
    segments: diameter ? [['M', 'N']] : [['O', 'N']],
    square: SQUARE,
  });

const nearOf = (x: number) => ({ below: [c(x - 1), c(x - 2)], above: [c(x + 1), c(x + 2)] });

export const circleInSquareForm: GeoGenerator = (rng, tier) => {
  if (tier === 3) {
    const half = randInt(rng, 3, 20);
    const s = 2 * half;
    const { below, above } = nearOf(half);
    const steps = [
      numberStep(ref('askD'), s),
      qtyChoiceStep(rng, ref('askR'), half, 'cm', [
        c(s, 'whole-not-half'),
        ...spreadCandidates(rng, below, [...above, c(s + 2)], 2),
      ]),
    ];
    const story = ref('circleInSquareS', { s });
    return geoItem('geo-radius-diameter', tier, story, steps, circleScene(half, true), 'cm', [s]);
  }
  if (rng() < 0.5) {
    const half = randInt(rng, 2, 20);
    const s = 2 * half;
    const { below, above } = nearOf(s);
    const step = qtyChoiceStep(rng, ref('askD'), s, 'cm', [
      c(half, 'radius-diameter-swap'),
      ...spreadCandidates(rng, below, [c(2 * s), ...above], 2),
    ]);
    const story = ref('circleInSquareS', { s });
    return geoItem('geo-radius-diameter', tier, story, [step], circleScene(half, true), 'cm');
  }
  const r = randInt(rng, 2, 20);
  const { below, above } = nearOf(2 * r);
  const step = qtyChoiceStep(rng, ref('askSquareSide'), 2 * r, 'cm', [
    c(r, 'radius-diameter-swap'),
    ...spreadCandidates(rng, below, [c(4 * r), ...above], 2),
  ]);
  const story = ref('circleInSquareR', { r });
  return geoItem('geo-radius-diameter', tier, story, [step], circleScene(r, false), 'cm');
};
