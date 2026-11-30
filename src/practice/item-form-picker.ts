// Form picker (Math plan Phase 1): one skill, several question forms, picked
// by tier. A form table lists each form with the lowest tier that may draw it;
// the picker chooses uniformly among the eligible forms. Pure and frozen
// after this phase — later phases only add rows to their own tables.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';

export interface FormOption<F> {
  readonly form: F;
  /** The lowest tier that may draw this form. */
  readonly minTier: SkillTier;
}

/**
 * Pick one form from the table, by tier.
 *
 * Exactly ONE rng draw per call — even when only one form is eligible — so
 * the rng contract is stable: adding a form never changes how many draws the
 * picker consumes, only which form the draw selects. (The draw itself shifts
 * the draws after it by one; pinned seeds are regenerated in the same PR.)
 */
export function pickForm<F>(rng: Rng, tier: SkillTier, table: readonly FormOption<F>[]): F {
  const roll = rng();
  const eligible = table.filter((t) => tier >= t.minTier);
  if (eligible.length === 0) {
    throw new Error(`item-form-picker: no form eligible for tier ${tier}`);
  }
  return (eligible[Math.floor(roll * eligible.length)] as FormOption<F>).form;
}
