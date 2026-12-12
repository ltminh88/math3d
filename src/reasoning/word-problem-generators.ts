// Two-step word problems (KNTT T1 B24, B27, B28, B39). Tier 1 asks each step, tier 2 only the
// result, tier 3 first asks which calculation solves it (misconception expressions) then the result.
// Story contexts live in word-problem-contexts.ts (phase 02): the generator draws the context
// by the seeded rng, so the same seed still reproduces the same item.
import { pick, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import {
  expressionChoiceStep,
  numberStep,
  pickName,
  pickNames,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningStep } from './reasoning-types';
import {
  WP_DIVIDE_THEN_ADD,
  WP_DIVIDE_THEN_SUB,
  WP_MORE_LESS_THEN_TOTAL,
  WP_TIMES_THEN_ADD,
  WP_TIMES_THEN_SUB,
  WP_UNIT_THEN_TIMES,
} from './word-problem-contexts';

const PICK_EXPR = ref('pickExpr');
const askBoth = (item: string) => ref('askBoth', { item });

/** Shared tier shape: [step 1, result] / [result] / [expression choice, result]. */
function tiered(
  tier: SkillTier,
  first: ReasoningStep,
  pickExpr: () => ReasoningStep,
  result: ReasoningStep,
): ReasoningStep[] {
  if (tier === 1) return [first, result];
  return tier === 2 ? [result] : [pickExpr(), result];
}

/** A, then B "gấp n lần" A; how many together? a·n + a. */
export const wpTimesThenAdd: ReasoningGenerator = (rng, tier) => {
  const n = pick(rng, TIER_RANGES[tier].factors);
  const a = randInt(rng, 2, Math.min(TIER_RANGES[tier].maxBase, Math.floor(MAX_NUMBER / (n + 1))));
  const [who1, who2] = pickNames(rng);
  const ctx = pick(rng, WP_TIMES_THEN_ADD);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref('askOther', { who: who2, item }), a * n),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${a} × ${n} + ${a}`, [
        { value: `${a} × ${n}`, misconception: 'one-step-only' },
        { value: `${a} + ${n} + ${a}`, misconception: 'add-instead-of-times' },
        { value: `${a} + ${n}`, misconception: 'add-instead-of-times' },
      ]),
    numberStep(askBoth(item), a * n + a),
  );
  return reasoningItem('wp-times-then-add', tier, story, steps, [a * n, a * n + a]);
};

/** A, then B is A "giảm n lần"; how many together? a + a:n. */
export const wpDivideThenAdd: ReasoningGenerator = (rng, tier) => {
  const n = pick(rng, TIER_RANGES[tier].factors);
  const maxQ = Math.min(
    Math.floor(TIER_RANGES[tier].maxBase / n),
    Math.floor(MAX_NUMBER / (n + 1)),
    // A named child holds at most 40 things: a = q·n stays ≤ 40.
    Math.floor(40 / n),
  );
  const q = randInt(rng, 2, Math.max(2, maxQ));
  const a = q * n;
  const [who1, who2] = pickNames(rng);
  const ctx = pick(rng, WP_DIVIDE_THEN_ADD);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref('askOther', { who: who2, item }), q),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${a} : ${n} + ${a}`, [
        { value: `${a} : ${n}`, misconception: 'one-step-only' },
        { value: `${a} − ${n} + ${a}`, misconception: 'minus-instead-of-divide' },
        { value: `${a} × ${n} + ${a}`, misconception: 'wrong-inverse' },
      ]),
    numberStep(askBoth(item), a + q),
  );
  return reasoningItem('wp-divide-then-add', tier, story, steps, [q, a + q]);
};

/** A, then B "gấp n lần" A; B uses a (as many as A has). a·n − a. */
export const wpTimesThenSub: ReasoningGenerator = (rng, tier) => {
  const n = pick(rng, TIER_RANGES[tier].factors);
  // A named child holds at most 40 things.
  const a = randInt(rng, 2, Math.min(TIER_RANGES[tier].maxBase, 40, Math.floor(MAX_NUMBER / n)));
  const [who1, who2] = pickNames(rng);
  const ctx = pick(rng, WP_TIMES_THEN_SUB);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref('askOther', { who: who2, item }), a * n),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${a} × ${n} − ${a}`, [
        { value: `${a} × ${n}`, misconception: 'one-step-only' },
        { value: `${a} × ${n} + ${a}`, misconception: 'wrong-step' },
        { value: `${a} − ${n}`, misconception: 'wrong-step' },
      ]),
    numberStep(ref('askLeftOver', { item }), a * n - a),
  );
  return reasoningItem('wp-times-then-sub', tier, story, steps, [a * n, a * n - a]);
};

/** A, then B is A "giảm n lần"; A uses as many as B has. a − a:n. */
export const wpDivideThenSub: ReasoningGenerator = (rng, tier) => {
  const n = pick(rng, TIER_RANGES[tier].factors);
  const maxQ = Math.min(
    Math.floor(TIER_RANGES[tier].maxBase / n),
    Math.floor(MAX_NUMBER / (n + 1)),
    // A named child holds at most 40 things: a = q·n stays ≤ 40.
    Math.floor(40 / n),
  );
  const q = randInt(rng, 2, Math.max(2, maxQ));
  const a = q * n;
  const [who1, who2] = pickNames(rng);
  const ctx = pick(rng, WP_DIVIDE_THEN_SUB);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref('askOther', { who: who2, item }), q),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${a} − ${a} : ${n}`, [
        { value: `${a} : ${n}`, misconception: 'one-step-only' },
        { value: `${a} + ${a} : ${n}`, misconception: 'wrong-step' },
        { value: `${a} × ${n} − ${a}`, misconception: 'wrong-inverse' },
      ]),
    numberStep(ref('askLeftOver', { item }), a - q),
  );
  return reasoningItem('wp-divide-then-sub', tier, story, steps, [q, a - q]);
};

/** A, B has d more / fewer; how many together? a + (a ± d). */
export const wpMoreLessThenTotal: ReasoningGenerator = (rng, tier) => {
  const ctx = pick(rng, WP_MORE_LESS_THEN_TOTAL);
  const more = ctx.more;
  // A named child holds at most 40 things.
  const maxA = Math.min(TIER_RANGES[tier].maxBase, 40);
  const a = randInt(rng, 6, maxA);
  const d = more ? randInt(rng, 1, Math.min(20, MAX_NUMBER - 2 * a)) : randInt(rng, 1, a - 1);
  const b = more ? a + d : a - d;
  const sign = more ? '+' : '−';
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, {
    who1,
    who2,
    a,
    d,
    item,
  });
  const steps = tiered(
    tier,
    numberStep(ref('askOther', { who: who2, item }), b),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${a} + (${a} ${sign} ${d})`, [
        { value: `${a} ${sign} ${d}`, misconception: 'one-step-only' },
        { value: `${a} + (${a} ${more ? '−' : '+'} ${d})`, misconception: 'wrong-step' },
        { value: `${a} + ${d}`, misconception: 'one-step-only' },
      ]),
    numberStep(askBoth(item), a + b),
  );
  return reasoningItem('wp-more-less-then-total', tier, story, steps, [b, a + b]);
};

/** `boxes` equal boxes hold `total`; how many in `m` boxes? total : boxes × m. */
export const wpUnitThenTimes: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const boxes = pick(rng, factors);
  const m = pick(
    rng,
    factors.filter((f) => f !== boxes),
  );
  const unit = randInt(rng, 2, Math.max(2, Math.floor(MAX_NUMBER / Math.max(boxes, m))));
  const total = boxes * unit;
  const ctx = pick(rng, WP_UNIT_THEN_TIMES);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, {
    ...(ctx.who ? { who: pickName(rng) } : {}),
    boxes,
    total,
    m,
    item,
  });
  const steps = tiered(
    tier,
    numberStep(ref('askUnit', { item }), unit),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${total} : ${boxes} × ${m}`, [
        { value: `${total} : ${boxes}`, misconception: 'one-step-only' },
        { value: `${total} + ${m}`, misconception: 'add-instead-of-times' },
        { value: `${total} × ${boxes} : ${m}`, misconception: 'wrong-inverse' },
      ]),
    numberStep(ref('askTotal', { m, item }), unit * m),
  );
  return reasoningItem('wp-unit-then-times', tier, story, steps, [unit, unit * m]);
};
