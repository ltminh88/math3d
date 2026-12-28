// Stages 18 and 19: round tens, then a two-digit number with a one-digit one. No column
// carries or borrows. The first tier draws both numbers in bundles and loose sticks, the
// second group joining or faded as the part taken away; higher tiers hide one number and
// show only the known part at the second hint, never the number to find.
import { randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import type { BundlesScene } from '../pictures/grade1-scenes';
import { onesOf, tensOf } from './shared';

const bundlesOf = (n: number): BundlesScene => ({
  kind: 'g1-bundles',
  tens: tensOf(n),
  ones: onesOf(n),
});
const bothNumbers = (a: number, b: number, adding: boolean): BundlesScene => ({
  ...bundlesOf(a),
  second: { tens: tensOf(b), ones: onesOf(b), way: adding ? 'join' : 'gone' },
});
interface Form {
  readonly storyKey: string;
  readonly params: Readonly<Record<string, number>>;
  readonly answer: number;
  readonly look: string;
  readonly lookParams?: Readonly<Record<string, number>>;
  readonly planKey: string;
  readonly planParams?: Readonly<Record<string, number>>;
  readonly picture: BundlesScene;
}
function item(skillId: string, tier: SkillTier, form: Form, numbers: string): Grade1Item {
  return {
    skillId,
    tier,
    story: { key: form.storyKey, params: form.params },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: form.answer }],
    work: [],
    ...(tier === 1 ? { scene: form.picture } : { hintScene: form.picture }),
    hints: [
      [
        { key: form.look, params: form.lookParams },
        { key: form.planKey, params: form.planParams },
      ],
    ],
    numbers,
  };
}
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
