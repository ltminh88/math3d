// The stages that open a block are about reading: their questions stand beside a text.
import { VIET3_BLOCKS, viet3SkillId } from './viet3-stages';

const READING_SKILLS: readonly string[] = VIET3_BLOCKS.map(({ from }) => viet3SkillId(from));

export const isReadingSkill = (id: string): boolean => READING_SKILLS.includes(id);
