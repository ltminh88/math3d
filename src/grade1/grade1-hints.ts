// The hints of a grade-1 question, maths or Vietnamese. The first one is the same for all
// of them: the question once more, to hear or to read, as many of these children cannot
// read yet. The second and third are its own, drawn in the words of its skill.
import type { PracticeItem } from '../practice/practice-scene';
import { wordsForSkill } from '../practice/words-for-skill';
import { isVietSkill } from '../viet1/viet-skill-entries';
import { isViet3Skill } from '../viet3/viet3-skill-entries';
import { viet3Words } from '../viet3/viet3-strings';
import type { Grade1Item } from './grade1-item';
import { isGrade1Skill } from './grade1-item-for-skill';
import { sharedGrade1Words } from './grade1-strings';

/** The hint of `rung` (1 to 3) for a step; null for a question that is not of grade 1. */
export function grade1Hint(item: PracticeItem, rung: number, stepIndex: number): string | null {
  const { skillId } = item;
  const readsAlone = isViet3Skill(skillId);
  if (!isGrade1Skill(skillId) && !isVietSkill(skillId) && !readsAlone) return null;
  if (rung <= 1) return (readsAlone ? viet3Words : sharedGrade1Words).text('onceMore');
  const own = (item as Grade1Item).hints[stepIndex];
  return own ? wordsForSkill(skillId)(own[rung === 2 ? 0 : 1]) : null;
}
