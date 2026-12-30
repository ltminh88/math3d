// Every skill of grade-1 Vietnamese: one for each stage. They stay out of SKILL_CATALOG:
// stickers, lessons and the daily practice of grade 3 are made from that list. The shared
// lookup knows them beside the grade-1 maths entries, under the family whose questions are
// answered by choosing and ordering cards; no new family is added for them.
import { entry, type SkillEntry } from '../learning/skill-entry';
import { vietSkillId } from './viet-item';
import { VIET1_WRITTEN_STAGES } from './viet1-readiness';

export const VIET1_ENTRIES: readonly SkillEntry[] = Object.freeze(
  VIET1_WRITTEN_STAGES.map((stage) => entry(vietSkillId(stage), 'logic', [])),
);

export const isVietSkill = (id: string): boolean => VIET1_ENTRIES.some((one) => one.id === id);
