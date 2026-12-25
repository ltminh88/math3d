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

/** How far down a button stands, and how far the boxes around it have been scrolled. */
type Standing = { top: number; scrolled: number };

/** A tap that counted: its click, the button, what it said, where it and every other one stood. */
type Tap = {
  click: MouseEvent;
  button: Element;
  said: string;
  place: DOMRect;
  stood: Map<Element, Standing>;
};

/** A button sinks a few pixels while it is pressed; a screen that scrolls moves farther. */
const PRESS_PX = 4;

function standingOf(button: Element): Standing {
  let scrolled = 0;
  for (let box = button.parentElement; box; box = box.parentElement) scrolled += box.scrollTop;
  return { top: button.getBoundingClientRect().top, scrolled };
}

/**
 * Whether a scroll, and nothing else, has moved `button` since the page last changed. An automated
 * tap scrolls to its button first; a finger that taps twice does not, so what a remark has pushed
 * up, or the game itself has scrolled to show it, is not meant here.
 */
function onlyScrolled(button: Element, tap: Tap): boolean {
  const from = tap.stood.get(button);
  if (!from) return false;
  const now = standingOf(button);
  const moved = now.top - from.top;
  return Math.abs(moved) > PRESS_PX && Math.abs(moved + now.scrolled - from.scrolled) <= PRESS_PX;
}

/** Whether `button`, as it is now, is another one than the finger pressed, standing at (x, y) in its place. */
function tookThePlace(button: Element, tap: Tap, x: number, y: number): boolean {
  // The same button saying the same thing is pressed again on purpose: a digit typed twice. Not a
  // wrong answer, which would miss twice with one choice, nor a place on a board (it says so).
  const once = button.matches?.('.wrong, .incorrect, [data-double-tap="once"]') ?? false;
  if (button === tap.button && button.textContent === tap.said && !once) return false;
  if (button !== tap.button && onlyScrolled(button, tap)) return false;
  const { left, right, top, bottom } = tap.place;
  return x >= left && x <= right && y >= top && y <= bottom;
}

/**
 * Every screen the guard stands on, and the one memory they share: a tap that opens a dialog,
 * the map or another screen is remembered there, so the second tap of the pair does not press
 * the button that has just appeared under the finger in the new screen.
 */
const screens = new Set<HTMLElement>();
let last: Tap | null = null;
let lastAt = 0;
let wake = (): void => {};

/** The screens still on the page, and the one just tapped on. */
function liveScreens(tapped: HTMLElement): HTMLElement[] {
  return [...screens].filter((screen) => screen === tapped || screen.isConnected);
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
    for (const shown of liveScreens(screen))
      for (const button of shown.querySelectorAll('button')) {
        const { left, right, top, bottom } = button.getBoundingClientRect();
        if (button.hasAttribute('aria-disabled')) continue;
        if (!tookThePlace(button, tap, (left + right) / 2, (top + bottom) / 2)) continue;
        button.setAttribute('aria-disabled', 'true');
        resting.add(button);
      }
  };
  let changed = false;
  const changes = new MutationObserver(() => {
    // The first change is the tap's own work, with whatever the game has scrolled to show it.
    for (const button of tap.stood.keys())
      if (!changed || !onlyScrolled(button, tap)) tap.stood.set(button, standingOf(button));
    changed = true;
    mark();
  });
  for (const shown of liveScreens(screen))
    changes.observe(shown, {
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
 * A finger that taps twice counts once, on every screen (the welcome, the HUD, the map, a level,
 * the practice dialog). Finishing a question shows the "next" button where the tick or the check
 * button stood, and tapping "next" shows a new question whose first answers can stand where
 * "next" stood, so the second tap of a pair used to press a button that had only just appeared
 * under the finger. A tap somewhere else counts at once, and so does pressing the same button
 * again while it still says the same thing — a number with the same digit twice is typed that
 * way; a button that now says something else is a new button under the finger, and one marked
 * wrong has been answered with: a double tap on a wrong answer is one miss. A button that was
 * shown before counts at once too when somebody has only scrolled to it. A key (`detail` 0)
 * counts at once, holds nothing back and ends the wait: a tap after it is a choice of its own.
 * The tap that counts for nothing does not start the wait again.
 */
export function restDoubleTaps(screen: HTMLElement): void {
  // A level's layer is made afresh each run: forget the ones that have left the page.
  for (const gone of screens) if (gone.isConnected === false) screens.delete(gone);
  screens.add(screen);
  screen.addEventListener(
    'click',
    (event: MouseEvent) => {
      if (event.detail === 0) {
        // A tap on a board that the game sends on to the card is still being handled: no key.
        if (last?.click.eventPhase) return;
        wake();
        last = null;
        return;
      }
      const button = (event.target as Element).closest?.('button, a[href]') ?? null;
      if (!button) return;
      const { clientX: x, clientY: y, timeStamp: at } = event;
      // Time never runs backwards on a page: an older stamp is another page's memory.
      if (at <= lastAt) {
        wake();
        last = null;
      }
      if (last && at - lastAt <= DOUBLE_TAP_MS && tookThePlace(button, last, x, y)) {
        event.stopPropagation();
        // The logo, a link, comes up under "Về thế giới": it would load the whole page again.
        if ('href' in button) event.preventDefault();
        return;
      }
      wake();
      const stood = new Map<Element, Standing>();
      for (const shown of liveScreens(screen))
        for (const other of shown.querySelectorAll('button')) {
          const { top, bottom } = other.getBoundingClientRect();
          if (bottom > top) stood.set(other, standingOf(other));
        }
      const place = button.getBoundingClientRect();
      last = { click: event, button, said: button.textContent ?? '', place, stood };
      lastAt = at;
      wake = markWhatRests(screen, last);
    },
    true,
  );
}
