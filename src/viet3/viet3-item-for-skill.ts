// One question of a grade-3 Vietnamese skill.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { viet3ItemForStage } from './viet3-generators';
import { VIET3_STAGES } from './viet3-stages';

export { isViet3Skill } from './viet3-skill-entries';

/** Throws only for a skill that is not of grade-3 Vietnamese. */
export function viet3ItemForSkill(id: string, rng: Rng, tier: SkillTier): PracticeItem {
  const row = VIET3_STAGES.find(({ skills }) => skills.includes(id));
  if (!row) throw new Error(`viet 3: no generator for skill "${id}"`);
  return viet3ItemForStage(row.stage, rng, tier);
}
