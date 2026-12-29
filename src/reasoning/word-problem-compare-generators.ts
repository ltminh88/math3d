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
  byTables: boolean,
): { big: number; small: number; n: number } {
  const top = topOf(ctx, tier);
  const low = (n: number): number =>
    ctx.fullMin !== undefined && ctx.fullMin * n <= top ? ctx.fullMin : (ctx.min ?? 2);
  // "Gấp mấy lần" divides the bigger quantity by the smaller one, and dividing
  // by a two-digit number is next year's work: a story that asks it keeps the
  // smaller quantity within the tables. A place whose floor is 10 (a class, a
  // garden, a stall) then holds exactly 10 on the smaller side, and a shop
  // keeps only the factors where its fuller floor of 21 never applied, since
  // that floor is above the cap and those factors drop out below.
  const cap = byTables ? 10 : Number.POSITIVE_INFINITY;
  const room = (n: number): number => Math.min(cap, Math.floor(top / n));
  const factors = [...TIER_RANGES[tier].factors, ...(tier > 1 ? [10] : [])];
  if (byTables && tier > 1) {
    // Picking the factor first starves the bigger table entries: a place
    // floored at 10 only ever deals small = 10, and at the other places the
    // wide small ranges of small factors crowd out 7, 8 and 9. Drawing evenly
    // from every (factor, small) pair the place allows spreads the divisor
    // over the whole table instead.
    const pairs = factors.flatMap((n) =>
      Array.from({ length: Math.max(0, room(n) - low(n) + 1) }, (_, i) => ({
        n,
        small: low(n) + i,
      })),
    );
    const { n, small } = pick(rng, pairs);
    return { big: small * n, small, n };
  }
  const n = pick(
    rng,
    factors.filter((f) => low(f) <= room(f)),
  );
  const small = randInt(rng, low(n), room(n));
  return { big: small * n, small, n };
}

function compare(
  skillId: string,
  rng: Rng,
  tier: SkillTier,
  contexts: readonly CompareContext[],
  finalAsk: 'times' | 'more',
): ReturnType<ReasoningGenerator> {
  // Tier 3 asks the other question first, so a difference story there asks
  // "gấp mấy lần" too; only difference tiers 1 and 2 never divide.
  const byTables = finalAsk === 'times' || tier === 3;
  const fitting = contexts.filter((c) => fitsTier(c, tier));
  // At tiers 2 and 3 a dividing story in a place floored at 10 (a class, a
  // garden, a stall, a shop) always divides by 10, which needs no table at
  // all, so the places without that floor — baskets, crates, gift boxes,
  // desks — are drawn three times as often there.
  const ctx = pick(
    rng,
    byTables && tier > 1
      ? fitting.flatMap((c) => Array.from({ length: (c.min ?? 2) >= 10 ? 1 : 3 }, () => c))
      : fitting,
  );
  const { big, small, n } = comparePair(rng, tier, ctx, byTables);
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
