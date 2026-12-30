// The speaker of one daily-practice skill item: grade-1 maths and Vietnamese are read to
// the child who cannot read them yet, each in its own words; every other skill stays
// silent. Vietnamese reads the command alone (viet1-aloud.ts), never the word to read.
import { isGrade1Skill } from '../grade1/grade1-item-for-skill';
import { questionAloud, stepAloud } from '../grade1/question-aloud';
import { vietQuestionAloud, vietStepAloud } from '../levels/viet1/viet1-aloud';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { isVietSkill } from '../viet1/viet-skill-entries';
import { mountQuestionSpeaker, type QuestionSpeaker } from './kit/question-speaker';

/** True when the item is read aloud and its card stands in the grade-1 layout. */
export const dailyItemSpoken = (skillId: string): boolean =>
  isGrade1Skill(skillId) || isVietSkill(skillId);

/** What the next step asks, in the subject's own words; empty when nothing is read. */
export function dailyStepAloud(skillId: string, item: ReasoningItem, nextStep: number): string {
  if (isVietSkill(skillId)) return vietStepAloud(item, nextStep);
  return isGrade1Skill(skillId) ? stepAloud(item, nextStep) : '';
}

/** The speaker on the card, or null for a skill that is not read aloud. */
export function mountDailySpeaker(
  skillId: string,
  item: ReasoningItem,
  card: HTMLElement,
  currentStep: () => number,
  signal: AbortSignal,
): QuestionSpeaker | null {
  if (!dailyItemSpoken(skillId)) return null;
  const viet = isVietSkill(skillId);
  return mountQuestionSpeaker(card, {
    question: () => (viet ? vietQuestionAloud(item) : questionAloud(item, currentStep())),
    signal,
  });
}
