// Compare word problems (KNTT T1 B39): "gấp mấy lần" and "hơn bao nhiêu" between two
// quantities. The trap is the other operation (difference vs quotient). Contexts —
// baskets, crates, classes, gardens — live in word-problem-contexts.ts (phase 02).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberChoiceStep, numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningStep } from './reasoning-types';
import {
  type CompareContext,
  WP_DIFFERENCE_COMPARE,
  WP_TIMES_COMPARE,
} from './word-problem-contexts';

/** The most the bigger place of `ctx` holds at `tier`. */
const topOf = (ctx: CompareContext, tier: SkillTier): number =>
  Math.min(TIER_RANGES[tier].maxBase, ctx.max ?? MAX_NUMBER);

/** A place whose floor leaves a single pair at this tier (10 and 20 at tier 1) is left out:
 *  every story of it would read the same. */
const fitsTier = (ctx: CompareContext, tier: SkillTier): boolean =>
  2 * (ctx.min ?? 2) < topOf(ctx, tier);

function comparePair(
  rng: Rng,
  tier: SkillTier,
  ctx: CompareContext,
): { big: number; small: number; n: number } {
  const top = topOf(ctx, tier);
  const low = (n: number): number =>
    ctx.fullMin !== undefined && ctx.fullMin * n <= top ? ctx.fullMin : (ctx.min ?? 2);
  const factors = [...TIER_RANGES[tier].factors, ...(tier > 1 ? [10] : [])];
  const n = pick(
    rng,
    factors.filter((f) => low(f) * f <= top),
  );
  const small = randInt(rng, low(n), Math.floor(top / n));
  return { big: small * n, small, n };
}

function compare(
  skillId: string,
  rng: Rng,
  tier: SkillTier,
  contexts: readonly CompareContext[],
  finalAsk: 'times' | 'more',
): ReturnType<ReasoningGenerator> {
  const ctx = pick(
    rng,
    contexts.filter((c) => fitsTier(c, tier)),
  );
  const { big, small, n } = comparePair(rng, tier, ctx);
  const item = pick(rng, ctx.nouns);
  const story = ref(ctx.key, { big, small, item });
  const askTimes = ref(ctx.askTimes, { item });
  const askMore = ref(ctx.askMore, { item });
  const [ask, other, answer, otherAnswer] =
    finalAsk === 'times'
      ? [askTimes, askMore, n, big - small]
      : [askMore, askTimes, big - small, n];
  const trap = [
    {
      value: otherAnswer,
      misconception:
        finalAsk === 'times'
          ? ('difference-not-quotient' as const)
          : ('quotient-not-difference' as const),
    },
  ];
  const steps: ReasoningStep[] =
    tier === 1
      ? [numberChoiceStep(rng, ask, answer, trap)]
      : tier === 2
        ? [numberStep(ask, answer)]
        : [numberStep(other, otherAnswer), numberStep(ask, answer)];
  return reasoningItem(skillId, tier, story, steps, [answer]);
}

/** "big gấp mấy lần small?" (B39); the trap is the difference. */
export const wpTimesCompare: ReasoningGenerator = (rng, tier) =>
  compare('wp-times-compare', rng, tier, WP_TIMES_COMPARE, 'times');

/** "big hơn small bao nhiêu?" (B39); the trap is the quotient. */
export const wpDifferenceCompare: ReasoningGenerator = (rng, tier) =>
  compare('wp-difference-compare', rng, tier, WP_DIFFERENCE_COMPARE, 'more');
