// The hints of a grade-1 question. The first one is the same for all of them: the question once more,
// to hear or to read, as many of these children cannot read yet. The second and third are its own.
import type { PracticeItem } from '../practice/practice-scene';
import type { Grade1Item } from './grade1-item';
import { isGrade1Skill } from './grade1-item-for-skill';
import { sharedGrade1Words } from './grade1-strings';
import { renderGrade1Prompt } from './grade1-words';

/** The hint of `rung` (1 to 3) for a step; null for a question that is not of grade 1. */
export function grade1Hint(item: PracticeItem, rung: number, stepIndex: number): string | null {
  if (!isGrade1Skill(item.skillId)) return null;
  if (rung <= 1) return sharedGrade1Words.text('onceMore');
  const own = (item as Grade1Item).hints[stepIndex];
  return own ? renderGrade1Prompt(own[rung === 2 ? 0 : 1]) : null;
}
