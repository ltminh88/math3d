// The question a practice item asks of a learned skill.
import { skillKey } from '../learning/fact-key';
import type { Rng } from '../learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../learning/skill-tiers';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { drawRunItem } from '../practice/run-item-draw';

/**
 * The step-kit's plan for one learned skill: its tier comes from the Leitner
 * box, unless the caller fixes it (an exam slot's own tier).
 * Draws fresh (anti-repeat Phase 3): the candidate avoids
 * the skill's `seen` list, the previous run of this lesson / daily, and the
 * fingerprints already shown this run (drawRunItem).
 */
export function skillPlan(
  skillId: string,
  box: number,
  rng: Rng,
  seen: readonly number[] = [],
  shownThisRun: readonly number[] = [],
  previousRun: readonly number[] = [],
  tierOverride?: SkillTier,
): ReasoningRoundPlan {
  const tier = tierOverride ?? skillTierOf({ box });
  return {
    skillId,
    tier,
    factKey: skillKey(skillId),
    item: drawRunItem(skillId, rng, tier, seen, previousRun, shownThisRun),
  };
}
