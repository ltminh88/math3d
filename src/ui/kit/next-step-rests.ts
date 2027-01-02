import { markWhatRests } from './double-tap-marks';
import { onTheSpot, pauseAfter, type Tap, tapOn, tookThePlace } from './double-tap-place';

/** Longer than the pause between two taps of an eager finger, shorter than reading a question. */
const REST_MS = 400;

/** Two taps closer together than this are one eager finger, not two choices. */
const DOUBLE_TAP_MS = 150;

/** The same on a board that is judged by a button of its own (`data-double-tap="board"`). "Done"
 * comes up where the last card lay, and "next" where "Done" stood: neither was there to be chosen
 * yet, and nobody types on a board, so nothing is lost when a second tap has to wait for longer. */
function pauseOn(button: Element): number {
  const marked = button.closest?.<HTMLElement>('[data-double-tap]');
  return marked?.dataset?.doubleTap === 'board' ? REST_MS : DOUBLE_TAP_MS;
}

/** Long after the wait, also for a page that was busy meanwhile: nothing of a tap is kept longer. */
const FORGET_MS = 1000;

/** A clock that rings this late has waited for a busy page, and so may the second tap of a pair. */
const LATE_MS = 100;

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
 * Every screen the guard stands on, and the one memory they share: a tap that opens a dialog,
 * the map or another screen is remembered there, so the second tap of the pair does not press
 * what has just appeared under the finger in the new screen.
 */
const screens = new Set<HTMLElement>();
/** The last tap that counted, and for how long what comes up in its place rests. */
let last: (Tap & { readonly rests: number }) | null = null;
const AWAKE = (): void => {};
let wake = AWAKE;
let forgetting: ReturnType<typeof setTimeout> | undefined;

/** When the finger came down whose click is on its way, and whether another one lay there then. */
let downAt: number | null = null;
let besideAnother = false;

/** The screens still on the page, and the one just tapped on. */
function liveScreens(tapped: HTMLElement): HTMLElement[] {
  return [...screens].filter((screen) => screen === tapped || screen.isConnected);
}

/** A level's layer is made afresh each run; its button would keep the whole scene of the last one. */
function dropGoneScreens(): void {
  for (const gone of screens) if (gone.isConnected === false) screens.delete(gone);
}

function forgetTap(): void {
  last = null;
  wake = AWAKE;
  dropGoneScreens();
}

function forgetLater(): void {
  const due = performance.now() + FORGET_MS;
  forgetting = setTimeout(() => {
    if (performance.now() - due > LATE_MS) forgetLater();
    else forgetTap();
  }, FORGET_MS);
}

/** From the next picture on the child sees what `tap` has brought up. */
function noteWhenDrawn(tap: Tap): void {
  tap.drawnAt = Number.POSITIVE_INFINITY;
  requestAnimationFrame(() =>
    setTimeout(() => {
      tap.drawnAt = performance.now();
    }),
  );
}

/**
 * A finger that taps twice counts once, on every screen with buttons (the welcome, the HUD, the
 * map, a level, the practice dialog). Finishing a question shows the "next" button where the tick
 * or the check button stood, and tapping "next" shows a new question whose first answers can stand
 * where "next" stood, so the second tap of a pair used to press a button that had only just
 * appeared under the finger. A tap somewhere else counts at once, and so does pressing the same
 * button again while it still says the same thing — a number with the same digit twice is typed
 * that way; a button that now says something else is a new button under the finger, and one marked
 * wrong has been answered with: a double tap on a wrong answer is one miss. A button that was
 * shown before counts at once too when somebody has only scrolled to it. A key (`detail` 0)
 * counts at once, holds nothing back and ends the wait: a tap after it is a choice of its own.
 * The tap that counts for nothing does not start the wait again.
 */
export function restDoubleTaps(screen: HTMLElement): void {
  dropGoneScreens();
  screens.add(screen);
  screen.addEventListener(
    'pointerdown',
    (event: PointerEvent) => {
      // Beside a finger that lies still Safari can stamp this one with the time of that one.
      besideAnother = event.isPrimary === false;
      downAt = besideAnother ? performance.now() : event.timeStamp;
    },
    true,
  );
  // The touch has become a scroll: no click of its own follows.
  screen.addEventListener(
    'pointercancel',
    () => {
      downAt = null;
    },
    true,
  );
  screen.addEventListener(
    'click',
    (event: MouseEvent) => {
      const { clientX: x, clientY: y, timeStamp: at } = event;
      const cameDown = downAt ?? at;
      downAt = null;
      if (event.detail === 0) {
        // A tap on a board that the game sends on to the card is still being handled: no key.
        if (last?.click.eventPhase) return;
        wake();
        last = null;
        return;
      }
      // Time never runs backwards on a page; the unit tests open one page after the other.
      if (last && at <= last.click.timeStamp && cameDown <= last.cameDown) {
        wake();
        last = null;
      }
      const button =
        (event.target as Element).closest?.('button, a[href], [data-tap-target]') ?? null;
      const twin = last && pauseAfter(last, at, cameDown) <= last.rests ? last : null;
      if (!button) {
        // The map takes taps on its picture. What is no button is never pressed twice on purpose.
        if (twin && onTheSpot(twin, x, y, screen !== twin.screen)) {
          event.stopPropagation();
          event.preventDefault(); // A row of the lesson list folds by itself.
        }
        return;
      }
      if (twin && tookThePlace(button, screen, twin, x, y)) {
        event.stopPropagation();
        // The logo, a link, comes up under "Về thế giới": it would load the whole page again.
        if ('href' in button) event.preventDefault();
        return;
      }
      wake();
      const shown = () => liveScreens(screen);
      last = { ...tapOn(event, cameDown, screen, button, shown()), rests: pauseOn(button) };
      if (besideAnother) noteWhenDrawn(last);
      wake = markWhatRests(shown, last, last.rests);
      clearTimeout(forgetting);
      // Counted from when the page is free again: leaving a level can keep it busy for that long.
      forgetting = setTimeout(forgetLater);
    },
    true,
  );
}
