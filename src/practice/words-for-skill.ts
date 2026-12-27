// The words of a skill's questions. Grade-1 maths has tables of its own; every other skill reads
// through the renderer of its family.
import { isGrade1Skill } from '../grade1/grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1/grade1-words';
import type { PromptRef } from '../reasoning/reasoning-types';
import { renderPromptFor } from './family-prompt-registry';
import { familyOfSkill } from './item-for-skill';

export function wordsForSkill(skillId: string): (prompt: PromptRef) => string {
  if (isGrade1Skill(skillId)) return renderGrade1Prompt;
  return renderPromptFor(familyOfSkill(skillId));
}
