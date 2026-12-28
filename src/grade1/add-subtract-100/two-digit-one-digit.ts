// Stage 19: a two-digit number with a one-digit one, the ones column quiet:
// no column carries or borrows. The first tier draws both numbers in bundles
// and loose sticks; higher tiers hide one number and show only the known part
// at the second hint.
import { randInt } from '../../learning/seeded-rng';
import type { Grade1Generator } from '../grade1-item';
import { bothNumbers, bundlesOf, item } from './bundles-two-groups-item';
import { onesOf } from './shared';

/** Stage 19: a two-digit number with a one-digit one, ones column quiet. */
export const twoDigitOneDigit: Grade1Generator = (rng, tier) => {
  const adding = rng() < 0.5;
  let a = 0;
  let b = 0;
  for (;;) {
    a = randInt(rng, 10, 99);
    b = randInt(rng, 1, 9);
    if (adding ? onesOf(a) + b <= 9 : onesOf(a) >= b) break;
  }
  const c = adding ? a + b : a - b;
  const numbers = `${a}${adding ? '+' : '−'}${b}`;
  if (tier === 1)
    return item(
      'g1-two-digit-one-digit',
      tier,
      {
        storyKey: adding ? 'add100' : 'subtract100',
        params: { a, b },
        answer: c,
        look: adding ? 'lookOnesStayAdd' : 'lookOnesStaySubtract',
        planKey: adding ? 'planAddOnes' : 'planSubtractOnes',
        planParams: { n: a, m: b },
        picture: bothNumbers(a, b, adding),
      },
      numbers,
    );
  const form = randInt(rng, 0, adding ? 2 : 1);
  if (form === 0)
    return item(
      'g1-two-digit-one-digit',
      tier,
      {
        storyKey: adding ? 'add100' : 'subtract100',
        params: { a, b },
        answer: c,
        look: adding ? 'lookOnesStayAdd' : 'lookOnesStaySubtract',
        planKey: adding ? 'planAddOnes' : 'planSubtractOnes',
        planParams: { n: a, m: b },
        picture: bothNumbers(a, b, adding),
      },
      numbers,
    );
  if (adding && form === 1)
    return item(
      'g1-two-digit-one-digit',
      tier,
      {
        storyKey: 'add100',
        params: { a: b, b: a },
        answer: c,
        look: 'lookOnesStayAdd',
        planKey: 'planAddOnes',
        planParams: { n: a, m: b },
        picture: bothNumbers(b, a, true),
      },
      numbers,
    );
  return item(
    'g1-two-digit-one-digit',
    tier,
    adding
      ? {
          storyKey: 'addMissingSecond',
          params: { a, c },
          answer: b,
          look: 'lookMissingOnes',
          planKey: 'planMissingAddOnes',
          planParams: { a, c },
          picture: bundlesOf(a),
        }
      : {
          storyKey: 'subtractMissing',
          params: { a, c },
          answer: b,
          look: 'lookMissingOnes',
          planKey: 'planMissingSubtractOnes',
          planParams: { a, c },
          picture: bundlesOf(a),
        },
    numbers,
  );
};
