// Marks which subject a daily item belongs to, so the dialog CSS can size it.

import { trr } from '../levels/shared/reasoning-round-strings';
import { answersAre } from '../levels/viet3/answers-are';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { skillBadgeText } from './daily-skill-item-html';

export function markDailyStepsSubject(
  stepsHost: HTMLElement,
  cardElement: HTMLElement,
  skillId: string,
  spoken: boolean,
  item?: ReasoningItem,
): void {
  // A multi/match step widens the box while it stands; mark the item from
  // the start (every step weighed now) so the box keeps that width once
  // the frame is gone. Grade-3 Vietnamese and the 1080 px picture items
  // have their own width rules and stay unmarked.
  const wide =
    item !== undefined &&
    !skillId.startsWith('viet3-') &&
    !skillId.startsWith('geo-') &&
    skillId !== 'money-pick-notes' &&
    playableSteps(item).some((step) => step.kind === 'multi' || step.kind === 'match');
  if (wide) stepsHost.classList.add('daily-steps--wide');
  if (spoken) stepsHost.classList.add('daily-steps--grade1');
  if (skillId.startsWith('viet1-')) stepsHost.classList.add('daily-steps--viet1');
  if (skillId.startsWith('viet3-')) {
    stepsHost.classList.add('daily-steps--viet3');
    cardElement.dataset.answers = answersAre(cardElement);
  }
}

/** The badge as announced: grade-3 Vietnamese by its subject, an exam by the challenge. */
export function announcedBadgeText(skillId: string, exam: boolean, spoken: boolean): string {
  if (spoken) return '';
  return skillId.startsWith('viet3-') && !exam ? skillBadgeText(skillId) : trr('badge');
}
