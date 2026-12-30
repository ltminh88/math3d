// One question of a grade-1 Vietnamese skill. A listening question comes only when the
// game is in Vietnamese and the device has a Vietnamese voice to read it with.
import { getLanguage } from '../i18n/i18n';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { questionVoice } from '../ui/kit/question-voice';
import { type VietItem, vietItemForStage } from './viet-generators';
import { VIET1_ENTRIES } from './viet-skill-entries';

export { isVietSkill } from './viet-skill-entries';

/** Pure and deterministic for a seeded `rng` apart from the voice the device offers;
 * throws only for a skill that is not of grade-1 Vietnamese. */
export function vietItemForSkill(id: string, rng: Rng, tier: SkillTier): VietItem {
  const stage = VIET1_ENTRIES.findIndex((entry) => entry.id === id) + 1;
  if (!stage) throw new Error(`viet 1: no generator for skill "${id}"`);
  const voice = getLanguage() === 'vi' && questionVoice().hasVoice();
  return vietItemForStage(stage, rng, tier, { voice });
}
