// The hints a grade-1 question brings along. The first one, "read it again", is the same as in
// every other level; the second and third are the question's own.
import type { PracticeItem } from '../practice/practice-scene';
import type { Grade1Item } from './grade1-item';
import { isGrade1Skill } from './grade1-item-for-skill';
import { renderGrade1Prompt } from './grade1-words';

/** The hint of `rung` (2 or 3) for a step; null for a question that is not of grade 1. */
export function grade1Hint(item: PracticeItem, rung: number, stepIndex: number): string | null {
  if (rung < 2 || !isGrade1Skill(item.skillId)) return null;
  const own = (item as Grade1Item).hints[stepIndex];
  return own ? renderGrade1Prompt(own[rung === 2 ? 0 : 1]) : null;
}
