// A story told as one expression (KNTT T1 B38, B42): Mum buys n bags of p and the family
// eats e (p × n − e); tier 3 pools two friends' or two classes' things and shares them out,
// (a + b) : n.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { childCap } from './child-noun-caps';
import { product } from './expression-generators';
import {
  expressionChoiceStep,
  FOOD_NOUNS,
  NO_ANIMAL_NOUNS,
  numberStep,
  pickNames,
  reasoningItem,
  ref,
  SCHOOL_NOUNS,
} from './reasoning-distractors';
import { CHILD_MAX, CLASS_MAX, CLASS_MIN, MAX_NUMBER } from './reasoning-ranges';
import type { ReasoningGenerator } from './reasoning-types';

/** A family buys what two children would eat, and never more than 40 things at once. */
const familyCap = (item: string): number => Math.min(CHILD_MAX, 2 * childCap(item));

/** Two shares pooled and split equally between n: two friends' own things (each within
 *  what one child holds) or two classes' school things (10–70 each). */
function pooledShares(rng: Rng) {
  const n = pick(rng, [2, 3, 4, 5]);
  const friends = rng() < 0.5;
  const item = pick(rng, friends ? NO_ANIMAL_NOUNS : SCHOOL_NOUNS);
  const [low, high] = friends ? [2, childCap(item)] : [CLASS_MIN, CLASS_MAX];
  const q = randInt(
    rng,
    Math.max(3, Math.ceil((2 * low) / n)),
    Math.floor(Math.min(2 * high, MAX_NUMBER) / n),
  );
  const total = n * q;
  const a = randInt(rng, Math.max(low, total - high), Math.min(high, total - low));
  return { n, friends, item, total, a, b: total - a };
}

export const exprFromStory: ReasoningGenerator = (rng, tier) => {
  const pickExpr = ref('pickExpr');
  if (tier === 3) {
    const { n, friends, item, total, a, b } = pooledShares(rng);
    const [who1, who2] = pickNames(rng);
    const story = friends
      ? ref('exprStoryShareFriends', { who1, who2, a, b, n, item })
      : ref('exprStoryShare', { a, b, n, item });
    const steps = [
      expressionChoiceStep(
        rng,
        pickExpr,
        `(${a} + ${b}) : ${n}`,
        [
          { value: `${a} + ${b} : ${n}`, misconception: 'ignore-brackets' },
          { value: `(${a} + ${b}) × ${n}`, misconception: 'wrong-inverse' },
          { value: `${a} + ${b} − ${n}`, misconception: 'minus-instead-of-divide' },
        ],
        { dropEqualValue: true },
      ),
      numberStep(ref(friends ? 'askEachFriend' : 'askEach', { item }), total / n),
    ];
    return reasoningItem('expr-from-story', tier, story, steps, [total, total / n]);
  }
  // The family eats what Mum bought, so the bags and boxes hold food only.
  const item = pick(rng, FOOD_NOUNS);
  const [n, p] = product(rng, familyCap(item));
  const e = randInt(rng, 1, n * p - 1);
  const story = ref(pick(rng, ['exprStoryEat', 'exprStoryBox'] as const), { n, p, e, item });
  const left = numberStep(ref('askLeftOver', { item }), n * p - e);
  const steps =
    tier === 1
      ? [numberStep(ref('askPart', { text: `${p} × ${n}` }), n * p), left]
      : [
          expressionChoiceStep(
            rng,
            pickExpr,
            `${p} × ${n} − ${e}`,
            [
              { value: `${n} + ${p} − ${e}`, misconception: 'add-instead-of-times' },
              { value: `${p} × ${n} + ${e}`, misconception: 'wrong-step' },
              { value: `${p} × ${n}`, misconception: 'one-step-only' },
            ],
            { dropEqualValue: true },
          ),
          left,
        ];
  return reasoningItem('expr-from-story', tier, story, steps, [n * p, n * p - e]);
};
