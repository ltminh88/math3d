/** Longer than the pause between two taps of an eager finger, shorter than reading a question. */
const REST_MS = 400;

/**
 * A finger that taps twice answers once. The answers of a next step often stand where the last ones
 * did, so for a moment they take no tap; the second tap used to answer a question the child had not
 * read yet. A click no finger or mouse has made (`detail` 0: a key) goes through. Only where a
 * child plays: a card on a page of its own answers at once.
 */
export function restAfterStepChange(answers: HTMLElement): void {
  if (!answers.closest?.('.level-layer, #dialog')) return;
  const hold = (event: MouseEvent): void => {
    if (event.detail > 0) event.stopPropagation();
  };
  answers.setAttribute('aria-disabled', 'true');
  answers.addEventListener('click', hold, true);
  setTimeout(() => {
    answers.removeAttribute('aria-disabled');
    answers.removeEventListener('click', hold, true);
  }, REST_MS);
}
