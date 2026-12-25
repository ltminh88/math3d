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

/** A tap that counted: the button, what it said, where it stood, and how far down every button was. */
type Tap = { button: Element; said: string; place: DOMRect; tops: Map<Element, number> };

/** A button sinks a few pixels while it is pressed; a screen that scrolls moves farther. */
const PRESS_PX = 4;

function buttonTops(screen: HTMLElement): Map<Element, number> {
  const tops = new Map<Element, number>();
  for (const button of screen.querySelectorAll('button')) {
    const { top, bottom } = button.getBoundingClientRect();
    if (bottom > top) tops.set(button, top);
  }
  return tops;
}

/** Whether `button` was in sight at the tap and has only been scrolled, the pressed one along with it. */
function scrolledAlong(button: Element, tap: Tap): boolean {
  const from = tap.tops.get(button);
  if (from === undefined) return false;
  const moved = button.getBoundingClientRect().top - from;
  const pressedMoved = tap.button.getBoundingClientRect().top - tap.place.top;
  return Math.abs(moved) > PRESS_PX && Math.abs(moved - pressedMoved) <= PRESS_PX;
}

/** Whether `button`, as it is now, is another one than the finger pressed, standing at (x, y) in its place. */
function tookThePlace(button: Element, tap: Tap, x: number, y: number): boolean {
  // The same button saying the same thing is the same choice again (a digit
  // typed twice) — unless the first tap marked it wrong: then the second tap
  // of a pair is the same eager finger, and the miss counts once.
  const markedWrong =
    button.classList?.contains('wrong') || button.classList?.contains('incorrect');
  if (button === tap.button && button.textContent === tap.said && !markedWrong) return false;
  if (button !== tap.button && scrolledAlong(button, tap)) return false;
  const { left, right, top, bottom } = tap.place;
  return x >= left && x <= right && y >= top && y <= bottom;
}

/**
 * While a tap on them counts for nothing, the buttons that have come up under the finger say that
 * they rest, so whoever asks first (a screen reader, an automated tap) waits instead of losing it.
 * The browser tells of a change of the page before it does anything else, so nobody finds such a
 * button unmarked; the clock catches what moves without a change of the page.
 */
function markWhatRests(screen: HTMLElement, tap: Tap): () => void {
  const resting = new Set<Element>();
  const mark = (): void => {
    for (const button of screen.querySelectorAll('button')) {
      const { left, right, top, bottom } = button.getBoundingClientRect();
      if (button.hasAttribute('aria-disabled')) continue;
      if (!tookThePlace(button, tap, (left + right) / 2, (top + bottom) / 2)) continue;
      button.setAttribute('aria-disabled', 'true');
      resting.add(button);
    }
  };
  const changes = new MutationObserver(mark);
  changes.observe(screen, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  });
  const clock = setInterval(mark, 20);
  const wake = (): void => {
    changes.disconnect();
    clearInterval(clock);
    clearTimeout(end);
    for (const button of resting) button.removeAttribute('aria-disabled');
    resting.clear();
  };
  const end = setTimeout(wake, DOUBLE_TAP_MS);
  return wake;
}

/**
 * A finger that taps twice counts once, on a whole screen where a child plays (a level, the
 * practice dialog). Finishing a question shows the "next" button where the tick or the check
 * button stood, and tapping "next" shows a new question whose first answers can stand where
 * "next" stood, so the second tap of a pair used to press a button that had only just appeared
 * under the finger. A tap somewhere else counts at once, and so does pressing the same button
 * again while it still says the same thing — a number with the same digit twice is typed that
 * way; a button that now says something else is a new button under the finger. A button the
 * child could already see counts at once too when the screen was only scrolled to it. A key
 * (`detail` 0) counts at once and holds nothing back. The tap that counts for nothing does
 * not start the wait again. The same button marked wrong by the first tap rests too: a
 * double tap on a wrong answer is one miss, not two.
 */
export function restDoubleTaps(screen: HTMLElement): void {
  let last: Tap | null = null;
  let lastAt = 0;
  let wake = (): void => {};
  screen.addEventListener(
    'click',
    (event: MouseEvent) => {
      if (event.detail === 0) return;
      const button = (event.target as Element).closest?.('button') ?? null;
      if (!button) return;
      const { clientX: x, clientY: y, timeStamp: at } = event;
      if (last && at - lastAt <= DOUBLE_TAP_MS && tookThePlace(button, last, x, y)) {
        event.stopPropagation();
        return;
      }
      wake();
      const place = button.getBoundingClientRect();
      last = { button, said: button.textContent ?? '', place, tops: buttonTops(screen) };
      lastAt = at;
      wake = markWhatRests(screen, last);
    },
    true,
  );
}
