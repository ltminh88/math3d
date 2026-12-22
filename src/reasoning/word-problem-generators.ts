// Two-step word problems (KNTT T1 B24, B27, B28, B39). Tier 1 asks each step, tier 2 only the
// result, tier 3 first asks which calculation solves it (misconception expressions) then the result.
// Story contexts live in word-problem-contexts.ts (phase 02): the generator draws the context
// by the seeded rng, so the same seed still reproduces the same item.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { nounsWithinCap, poolCap } from './child-noun-caps';
import {
  type Candidate,
  expressionChoiceStep,
  numberStep,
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
  type WpContext,
} from './word-problem-contexts';

export const PICK_EXPR = ref('pickExpr');

/**
 * The tier-3 "which calculation?" step: a trap worth the right value is dropped.
 * The final question rides along as goal params, so the prompt can state the
 * goal before asking for the calculation that reaches it.
 */
export const pickExprStep = (
  rng: Rng,
  correct: string,
  traps: readonly Candidate<string>[],
  goal?: { readonly key: string; readonly params?: Record<string, string | number> },
) =>
  expressionChoiceStep(
    rng,
    goal
      ? ref('pickExpr', {
          goalKey: goal.key,
          ...Object.fromEntries(Object.entries(goal.params ?? {}).map(([k, v]) => [`g_${k}`, v])),
        })
      : PICK_EXPR,
    correct,
    traps,
    { dropEqualValue: true },
  );
/** The last question of an add frame: what the two children have, set out or packed. */
const askBoth = (ctx: WpContext, item: string) => ref(ctx.askLast ?? 'askBoth', { item });

/** A frame, then a factor small enough that a·n (or a = q·n) fits the frame's caps. */
function frameAndFactor(rng: Rng, tier: SkillTier, contexts: readonly WpContext[]) {
  const ctx = pick(rng, contexts);
  const cap = poolCap(ctx.nouns, ctx.harvest);
  const n = pick(
    rng,
    TIER_RANGES[tier].factors.filter((f) => 2 * f <= cap),
  );
  return { ctx, cap, n };
}

/** "gấp n lần": the second child holds a·n, so the noun is one a child holds a·n of. */
function timesDraw(rng: Rng, tier: SkillTier, contexts: readonly WpContext[]) {
  const { ctx, cap, n } = frameAndFactor(rng, tier, contexts);
  const a = randInt(rng, 2, Math.min(TIER_RANGES[tier].maxBase, Math.floor(cap / n)));
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, nounsWithinCap(ctx.nouns, a * n, ctx.harvest));
  return { ctx, n, a, who1, who2, item };
}

/** "giảm n lần": the first child holds a = q·n and the second q. */
function divideDraw(rng: Rng, tier: SkillTier, contexts: readonly WpContext[]) {
  const { ctx, cap, n } = frameAndFactor(rng, tier, contexts);
  const maxQ = Math.min(
    Math.floor(TIER_RANGES[tier].maxBase / n),
    Math.floor(MAX_NUMBER / (n + 1)),
    Math.floor(cap / n),
  );
  const q = randInt(rng, 2, Math.max(2, maxQ));
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, nounsWithinCap(ctx.nouns, q * n, ctx.harvest));
  return { ctx, n, a: q * n, q, who1, who2, item };
}

/** Shared tier shape: [step 1, result] / [result] / [expression choice, result]. */
export function tiered(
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
  const { ctx, n, a, who1, who2, item } = timesDraw(rng, tier, WP_TIMES_THEN_ADD);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref(ctx.askFirst ?? 'askOther', { who: who2, item }), a * n),
    () =>
      pickExprStep(
        rng,
        `${a} × ${n} + ${a}`,
        [
          { value: `${a} × ${n}`, misconception: 'one-step-only' },
          { value: `${a} + ${n} + ${a}`, misconception: 'add-instead-of-times' },
          { value: `${a} + ${n}`, misconception: 'add-instead-of-times' },
        ],
        askBoth(ctx, item),
      ),
    numberStep(askBoth(ctx, item), a * n + a),
  );
  return reasoningItem('wp-times-then-add', tier, story, steps, [a * n, a * n + a]);
};

/** A, then B is A "giảm n lần"; how many together? a + a:n. */
export const wpDivideThenAdd: ReasoningGenerator = (rng, tier) => {
  const { ctx, n, a, q, who1, who2, item } = divideDraw(rng, tier, WP_DIVIDE_THEN_ADD);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref(ctx.askFirst ?? 'askOther', { who: who2, item }), q),
    () =>
      pickExprStep(
        rng,
        `${a} : ${n} + ${a}`,
        [
          { value: `${a} : ${n}`, misconception: 'one-step-only' },
          { value: `${a} − ${n} + ${a}`, misconception: 'minus-instead-of-divide' },
          { value: `${a} × ${n} + ${a}`, misconception: 'wrong-inverse' },
        ],
        askBoth(ctx, item),
      ),
    numberStep(askBoth(ctx, item), a + q),
  );
  return reasoningItem('wp-divide-then-add', tier, story, steps, [q, a + q]);
};

/** A, then B "gấp n lần" A; B uses a (as many as A has). a·n − a. */
export const wpTimesThenSub: ReasoningGenerator = (rng, tier) => {
  const { ctx, n, a, who1, who2, item } = timesDraw(rng, tier, WP_TIMES_THEN_SUB);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref(ctx.askFirst ?? 'askOther', { who: who2, item }), a * n),
    () =>
      pickExprStep(
        rng,
        `${a} × ${n} − ${a}`,
        [
          { value: `${a} × ${n}`, misconception: 'one-step-only' },
          { value: `${a} × ${n} + ${a}`, misconception: 'wrong-step' },
          { value: `${a} − ${n}`, misconception: 'wrong-step' },
        ],
        ref(ctx.askLast ?? 'askLeftOverWho', { who: who2, item }),
      ),
    numberStep(ref(ctx.askLast ?? 'askLeftOverWho', { who: who2, item }), a * n - a),
  );
  return reasoningItem('wp-times-then-sub', tier, story, steps, [a * n, a * n - a]);
};

/** A, then B is A "giảm n lần"; A uses as many as B has. a − a:n. */
export const wpDivideThenSub: ReasoningGenerator = (rng, tier) => {
  const { ctx, n, a, q, who1, who2, item } = divideDraw(rng, tier, WP_DIVIDE_THEN_SUB);
  const story = ref(ctx.key, { who1, who2, a, n, item });
  const steps = tiered(
    tier,
    numberStep(ref(ctx.askFirst ?? 'askOther', { who: who2, item }), q),
    () =>
      pickExprStep(
        rng,
        `${a} − ${a} : ${n}`,
        [
          { value: `${a} : ${n}`, misconception: 'one-step-only' },
          { value: `${a} + ${a} : ${n}`, misconception: 'wrong-step' },
          { value: `${a} × ${n} − ${a}`, misconception: 'wrong-inverse' },
        ],
        ref('askLeftOverWho', { who: who1, item }),
      ),
    numberStep(ref('askLeftOverWho', { who: who1, item }), a - q),
  );
  return reasoningItem('wp-divide-then-sub', tier, story, steps, [q, a - q]);
};

/** A, B has d more / fewer; how many together? a + (a ± d). */
export const wpMoreLessThenTotal: ReasoningGenerator = (rng, tier) => {
  const ctx = pick(rng, WP_MORE_LESS_THEN_TOTAL);
  const more = ctx.more;
  const cap = poolCap(ctx.nouns, ctx.harvest);
  const a = randInt(rng, 6, Math.min(TIER_RANGES[tier].maxBase, cap - (more ? 1 : 0)));
  const d = randInt(rng, 1, more ? Math.min(20, cap - a) : a - 1);
  const b = more ? a + d : a - d;
  const sign = more ? '+' : '−';
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, nounsWithinCap(ctx.nouns, Math.max(a, b), ctx.harvest));
  const story = ref(ctx.key, { who1, who2, a, d, item });
  const steps = tiered(
    tier,
    numberStep(ref(ctx.askFirst ?? 'askOther', { who: who2, item }), b),
    () =>
      pickExprStep(
        rng,
        `${a} + (${a} ${sign} ${d})`,
        [
          { value: `${a} ${sign} ${d}`, misconception: 'one-step-only' },
          { value: `${a} + (${a} ${more ? '−' : '+'} ${d})`, misconception: 'wrong-step' },
          { value: `${a} + ${d}`, misconception: 'one-step-only' },
        ],
        askBoth(ctx, item),
      ),
    numberStep(askBoth(ctx, item), a + b),
  );
  return reasoningItem('wp-more-less-then-total', tier, story, steps, [b, a + b]);
};
