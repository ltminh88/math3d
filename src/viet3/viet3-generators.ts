// One question of a grade-3 Vietnamese stage.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';

/** Pure and deterministic for a seeded `rng`; throws for a stage that is not written. */
export function viet3ItemForStage(stage: number, _rng: Rng, _tier: SkillTier): PracticeItem {
  throw new Error(`viet 3: stage ${stage} has no questions`);
}
