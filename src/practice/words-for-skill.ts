// The words of a skill's questions. Grade-1 maths and Vietnamese have tables of their own;
// every other skill reads through the renderer of its family.
import { isGrade1Skill } from '../grade1/grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1/grade1-words';
import type { PromptRef } from '../reasoning/reasoning-types';
import { isVietSkill } from '../viet1/viet-skill-entries';
import { renderVietPrompt } from '../viet1/viet-strings';
import { isViet3Skill } from '../viet3/viet3-skill-entries';
import { renderViet3Prompt } from '../viet3/viet3-strings';
import { renderPromptFor } from './family-prompt-registry';
import { familyOfSkill } from './item-for-skill';

export function wordsForSkill(skillId: string): (prompt: PromptRef) => string {
  if (isGrade1Skill(skillId)) return renderGrade1Prompt;
  if (isVietSkill(skillId)) return renderVietPrompt;
  if (isViet3Skill(skillId)) return renderViet3Prompt;
  return renderPromptFor(familyOfSkill(skillId));
}
