// Stage 18: round tens added and taken away, no column carries or borrows.
// The first tier draws both numbers in bundles and loose sticks; higher tiers
// hide one number and show only the known part at the second hint.
import { randInt } from '../../learning/seeded-rng';
import type { Grade1Generator } from '../grade1-item';
import { bothNumbers, bundlesOf, item } from './bundles-two-groups-item';
import { tensOf } from './shared';

/** Stage 18: both numbers round tens, the result from 10 to 90. */
export const roundTens: Grade1Generator = (rng, tier) => {
  const adding = rng() < 0.5;
  let a = 0;
  let b = 0;
  for (;;) {
    a = randInt(rng, 1, 8) * 10;
    b = randInt(rng, 1, 8) * 10;
    const result = adding ? a + b : a - b;
    if (result >= 10 && result <= 90) break;
  }
  const c = adding ? a + b : a - b;
  if (tier === 1)
    return item(
      'g1-round-tens',
      tier,
      {
        storyKey: adding ? 'add100' : 'subtract100',
        params: { a, b },
        answer: c,
        look: adding ? 'lookBundlesJoin' : 'lookBundlesGone',
        planKey: adding ? 'planAddRoundTens' : 'planSubtractRoundTens',
        planParams: { x: tensOf(a), y: tensOf(b) },
        picture: bothNumbers(a, b, adding),
      },
      `${a}${adding ? '+' : '−'}${b}`,
    );
  if (!adding)
    return item(
      'g1-round-tens',
      tier,
      {
        storyKey: 'subtractMissing',
        params: { a, c },
        answer: b,
        look: 'lookMissingSubtractTens',
        lookParams: { a, x: tensOf(a), z: tensOf(c) },
        planKey: 'planMissingSubtractTens',
        planParams: { x: tensOf(a), z: tensOf(c) },
        picture: bundlesOf(a),
      },
      `${a}−${b}`,
    );
  const missingFirst = rng() < 0.5;
  return item(
    'g1-round-tens',
    tier,
    missingFirst
      ? {
          storyKey: 'addMissingFirst',
          params: { b, c },
          answer: a,
          look: 'lookMissingAddTens',
          lookParams: { n: b, x: tensOf(b), z: tensOf(c) },
          planKey: 'planMissingAddTens',
          planParams: { x: tensOf(b), z: tensOf(c) },
          picture: bundlesOf(b),
        }
      : {
          storyKey: 'addMissingSecond',
          params: { a, c },
          answer: b,
          look: 'lookMissingAddTens',
          lookParams: { n: a, x: tensOf(a), z: tensOf(c) },
          planKey: 'planMissingAddTens',
          planParams: { x: tensOf(a), z: tensOf(c) },
          picture: bundlesOf(a),
        },
    `${a}+${b}`,
  );
};
