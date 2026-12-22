// The shared tier shape of the two-step word problems: tier 1 asks each step,
// tier 2 only the result, tier 3 first asks which calculation solves it.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, expressionChoiceStep, ref } from './reasoning-distractors';
import type { ReasoningStep } from './reasoning-types';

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
