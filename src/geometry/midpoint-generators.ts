// KNTT T1 B16 (điểm ở giữa, trung điểm): the midpoint skills. Split from the old
// midpoint-and-circle file (Math plan Phase 11, seed-equal).
import { pick, randInt } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoGenerator } from './geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from './geometry-distractors';
import { MIDPOINT_LENGTHS } from './geometry-ranges';

const segmentScene = (length: number, m: number) =>
  scene({
    kind: 'segment',
    length,
    points: [
      { label: 'A', at: 0 },
      { label: 'M', at: m },
      { label: 'B', at: length },
    ],
  });

export const geoMidpoint: GeoGenerator = (rng, tier) => {
  const [lo, hi] = MIDPOINT_LENGTHS[tier];
  const half = randInt(rng, lo / 2, hi / 2);
  const len = 2 * half;
  if (tier === 1) {
    const steps = [numberStep(ref('askAM'), half)];
    return geoItem(
      'geo-midpoint',
      tier,
      ref('midFind', { len }),
      steps,
      segmentScene(len, half),
      'cm',
    );
  }
  if (tier === 2) {
    const steps = [
      qtyChoiceStep(rng, ref('askAB'), len, 'cm', [
        { value: half, misconception: 'half-not-double' },
        { value: half + 2, misconception: 'wrong-step' },
      ]),
    ];
    const s = segmentScene(len, half);
    return geoItem('geo-midpoint', tier, ref('midDouble', { half }), steps, s, 'cm', [len]);
  }
  // Tier 3: "M ở giữa A và B" is not enough: AM must equal MB. Unequal parts keep an even total.
  const truth = rng() < 0.5;
  const shift = truth
    ? 0
    : pick(
        rng,
        [1, 2, 3].filter((d) => d < half),
      );
  const am = half + shift * (rng() < 0.5 ? 1 : -1);
  const mb = len - am;
  const fix = { prompt: ref('fixMid', { len }), answer: half };
  const step: ReasoningStep = {
    kind: 'verdict',
    prompt: ref('isItTrue'),
    statement: ref('stmtMid'),
    answer: truth,
    ...(truth ? {} : { fix }),
  };
  const story = ref('midCheck', { am, mb });
  return geoItem('geo-midpoint', tier, story, [step], segmentScene(len, am), 'cm', [len, half]);
};

/** B16 second skill: the missing part of a segment, the whole from its parts,
 * or half of a segment at its midpoint (tier 3, AM = MB = AB / 2). Tiers 1–2
 * use unequal parts, so M is not the midpoint there. */
export const geoMidpointLength: GeoGenerator = (rng, tier) => {
  if (tier === 1) {
    // AB and AM given → MB = AB − AM.
    const [lo, hi] = MIDPOINT_LENGTHS[1];
    const len = 2 * randInt(rng, Math.max(lo / 2, 2), hi / 2);
    const am = 2 * randInt(rng, 1, len / 2 - 1);
    const mb = len - am;
    return geoItem(
      'geo-midpoint-length',
      tier,
      ref('midPart', { len, am }),
      [numberStep(ref('askMB'), mb)],
      segmentScene(len, am),
      'cm',
      [mb],
    );
  }
  if (tier === 2) {
    // AM and MB given → AB = AM + MB.
    const am = 2 * randInt(rng, 1, 6);
    const mb = 2 * randInt(rng, 1, 6);
    const len = am + mb;
    const steps = [
      qtyChoiceStep(rng, ref('askAB'), len, 'cm', [
        { value: am, misconception: 'one-step-only' },
        { value: mb, misconception: 'one-step-only' },
      ]),
    ];
    return geoItem(
      'geo-midpoint-length',
      tier,
      ref('midSum', { am, mb }),
      steps,
      segmentScene(len, am),
      'cm',
      [len],
    );
  }
  // Tier 3: M is the midpoint of AB (R10) — AM = MB = AB / 2.
  const [lo, hi] = MIDPOINT_LENGTHS[3];
  const len = 2 * randInt(rng, Math.max(lo / 2, 2), hi / 2);
  const am = len / 2;
  return geoItem(
    'geo-midpoint-length',
    tier,
    ref('midHalf', { len }),
    [numberStep(ref('askAM'), am)],
    segmentScene(len, am),
    'cm',
    [am],
  );
};
