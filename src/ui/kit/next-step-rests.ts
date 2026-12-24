/** Longer than the pause between two taps of an eager finger, shorter than reading a question. */
const REST_MS = 400;

/** Two taps closer together than this are one eager finger, not two choices. */
const DOUBLE_TAP_MS = 150;

/** Where the button stands that a finger or the mouse has pressed; a key (`detail` 0) has no place. */
export function pressedPlace(event: MouseEvent): DOMRect | null {
  if (event.detail === 0) return null;
  return (event.target as Element).closest('button')?.getBoundingClientRect() ?? null;
}

/**
 * A finger that taps twice answers once. The answers of a next step often stand where the last ones
 * did, so for a moment another tap on the place of the button just `pressed` counts for nothing; it
 * used to answer a question the child had not read yet. A tap on any other place counts, and ends
 * the rest: a child who knows the next number types it without a pause, and a digit lost there made
 * it a wrong one. A click no finger or mouse has made goes through as well. Only where a child
 * plays: a card on a page of its own answers at once.
 */
export function restAfterStepChange(answers: HTMLElement, pressed: DOMRect | null): void {
  if (!pressed || !answers.closest?.('.level-layer, #dialog')) return;
  const { left, right, top, bottom } = pressed;
  const hold = (event: MouseEvent): void => {
    const { detail, clientX: x, clientY: y } = event;
    if (detail === 0) return;
    if (x >= left && x <= right && y >= top && y <= bottom) event.stopPropagation();
    else wake();
  };
  const wake = (): void => {
    clearTimeout(timer);
    answers.removeAttribute('aria-disabled');
    answers.removeEventListener('click', hold, true);
  };
  const timer = setTimeout(wake, REST_MS);
  answers.setAttribute('aria-disabled', 'true');
  answers.addEventListener('click', hold, true);
}

/**
 * A finger that taps twice counts once, on a whole screen where a child plays (a level, the
 * practice dialog). Finishing a question shows the "next" button where the tick or the check
 * button stood, and tapping "next" shows a new question whose first answers can stand where
 * "next" stood, so the second tap of a pair used to press a button that had only just appeared
 * under the finger. A tap somewhere else counts at once, and so does pressing the same button
 * again while it still says the same thing — a number with the same digit twice is typed that
 * way; a button that now says something else is a new button under the finger. A key
 * (`detail` 0) counts at once and holds nothing back. The tap that counts for nothing does
 * not start the wait again.
 */
export function restDoubleTaps(screen: HTMLElement): void {
  let last: { button: Element; said: string; place: DOMRect; at: number } | null = null;
  screen.addEventListener(
    'click',
    (event: MouseEvent) => {
      if (event.detail === 0) return;
      const button = (event.target as Element).closest?.('button') ?? null;
      if (!button) return;
      const { clientX: x, clientY: y, timeStamp: at } = event;
      const said = button.textContent ?? '';
      const sameButton = button === last?.button && said === last.said;
      if (last && !sameButton && at - last.at <= DOUBLE_TAP_MS) {
        const { left, right, top, bottom } = last.place;
        if (x >= left && x <= right && y >= top && y <= bottom) {
          event.stopPropagation();
          return;
        }
      }
      last = { button, said, place: button.getBoundingClientRect(), at };
    },
    true,
  );
}
