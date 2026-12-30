// Stage 24 reviews the whole year: no new form and no new table. A question is drawn
// from an earlier stage at the same tier and voice, only its skill becomes stage 24.
// Four groups stand alike, and inside a group each stage alike; `asks` carries the
// group and the form so a run lets the groups take turns.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type VietItem, vietSkillId } from './viet-item';
import { shuffled } from './viet-pick';

export const REVIEW_GROUPS: readonly (readonly number[])[] = [
  [1, 2, 3, 4, 5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16, 18, 20],
  [17, 19, 21, 22, 23],
];

/** Draws one question of an earlier stage, as vietItemForStage does. */
export type DrawStage = (stage: number, rng: Rng, tier: SkillTier, voice: boolean) => VietItem;

export function makeReviewItem(
  rng: Rng,
  tier: SkillTier,
  voice: boolean,
  draw: DrawStage,
): VietItem {
  const group = Math.floor(rng() * REVIEW_GROUPS.length);
  const stages = shuffled(rng, [...(REVIEW_GROUPS[group] as readonly number[])]);
  let lastError: unknown;
  for (const stage of stages) {
    try {
      const item = draw(stage, rng, tier, voice);
      return {
        ...item,
        skillId: vietSkillId(24),
        asks: [`review-group-${group + 1}`, item.kind],
      };
    } catch (error) {
      // A stage whose table is not written yet deals nothing; the group still stands
      // on its other stages. With every table standing the first stage drawn deals.
      lastError = error;
    }
  }
  throw lastError;
}
