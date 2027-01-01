// Marks which subject a daily item belongs to, so the dialog CSS can size it.

import { answersAre } from '../levels/viet3/answers-are';

export function markDailyStepsSubject(
  stepsHost: HTMLElement,
  cardElement: HTMLElement,
  skillId: string,
  spoken: boolean,
): void {
  if (spoken) stepsHost.classList.add('daily-steps--grade1');
  if (skillId.startsWith('viet1-')) stepsHost.classList.add('daily-steps--viet1');
  if (skillId.startsWith('viet3-')) {
    stepsHost.classList.add('daily-steps--viet3');
    cardElement.dataset.answers = answersAre(cardElement);
  }
}
