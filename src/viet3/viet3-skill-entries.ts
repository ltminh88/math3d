// Every skill of grade-3 Vietnamese: one for each written stage. Like grade-1 Vietnamese they stay
// out of SKILL_CATALOG, which stickers, lessons and the daily practice of maths are made from.
import { entry, type SkillEntry } from '../learning/skill-entry';
import { VIET3_WRITTEN_STAGES } from './viet3-readiness';
import { viet3SkillId } from './viet3-stages';

export const VIET3_ENTRIES: readonly SkillEntry[] = Object.freeze(
  VIET3_WRITTEN_STAGES.map((stage) => entry(viet3SkillId(stage), 'logic', [])),
);

export const isViet3Skill = (id: string): boolean => VIET3_ENTRIES.some((one) => one.id === id);
