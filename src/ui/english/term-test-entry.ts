// The term practice-test button under the subject blocks: maths as before,
// Vietnamese once stages 12 and 17 are ready, nothing on the English page.
// The home page only renders it and wires it in one line each.
import { grade1StageReady } from '../../grade1/grade1-readiness';
import { vietStageReady } from '../../viet1/viet1-readiness';
import { startGrade1TermTest } from '../term-test-grade1';
import { tt } from '../term-test-strings';
import { startViet1TermTest } from '../term-test-viet1';
import type { HomeSubject } from './home-subject-tabs';

/** Whether the open subject has a term test to offer right now. */
function offered(subject: HomeSubject): boolean {
  if (subject === 'maths') return grade1StageReady(25);
  if (subject === 'vietnamese') return vietStageReady(12) && vietStageReady(17);
  return false;
}

/** Draws the button for the open subject, or hides it. */
export function renderTermTestEntry(button: HTMLElement, subject: HomeSubject): void {
  button.hidden = !offered(subject);
  button.innerHTML = `<span class="term-test-entry__title">${tt('title')}</span><span class="term-test-entry__rules">${tt('rulesLine')}</span>`;
}

/** Wires the button once: a tap starts the open subject's test, review
 * opens that subject's stage, closing comes back to the home page. */
export function wireTermTestEntry(
  button: HTMLElement,
  subjectOf: () => HomeSubject,
  enterStage: (subject: HomeSubject, stage: number) => void,
  onClose: () => void,
): void {
  button.addEventListener('click', () => {
    const subject = subjectOf();
    const enter = (stage: number) => enterStage(subject, stage);
    if (subject === 'maths') startGrade1TermTest(enter, onClose);
    else if (subject === 'vietnamese') startViet1TermTest(enter, onClose);
  });
}
