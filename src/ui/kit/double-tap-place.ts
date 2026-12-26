// Where a finger has tapped, what stood there then, and whether what stands there now has only come
// up under the finger since: the second tap of a pair must not press it (next-step-rests.ts).

/** How far down a button stands, and how far the boxes around it have been scrolled. */
type Standing = { top: number; scrolled: number };

/**
 * A tap that counted: its click and when the finger came down, the screen and the button, what it
 * said, where it and every other one stood.
 */
export type Tap = {
  click: MouseEvent;
  cameDown: number;
  screen: HTMLElement;
  button: Element;
  said: string;
  place: DOMRect;
  stood: Map<Element, Standing>;
  /** Of a tap beside another finger: when what it brought up stood on the glass; never as yet. */
  drawnAt?: number;
};

/** A button sinks a few pixels while it is pressed; a screen that scrolls moves farther. */
const PRESS_PX = 4;

/** One finger that taps twice comes down again this near to where it was. */
const SLIP_PX = 12;

export function standingOf(button: Element): Standing {
  let scrolled = 0;
  for (let box = button.parentElement; box; box = box.parentElement) scrolled += box.scrollTop;
  return { top: button.getBoundingClientRect().top, scrolled };
}

/** Remembers a tap on `button`, with where every button of the `shown` screens stands. */
export function tapOn(
  click: MouseEvent,
  cameDown: number,
  screen: HTMLElement,
  button: Element,
  shown: readonly HTMLElement[],
): Tap {
  const stood = new Map<Element, Standing>();
  for (const one of shown)
    for (const other of one.querySelectorAll('button')) {
      const { top, bottom } = other.getBoundingClientRect();
      if (bottom > top) stood.set(other, standingOf(other));
    }
  const place = button.getBoundingClientRect();
  return { click, cameDown, screen, button, said: button.textContent ?? '', place, stood };
}

/**
 * The pause (ms) between `tap` and one whose click came `at` a time, from click to click or from
 * finger to finger, whichever is shorter. Safari on iPads and iPhones gives a click the time at
 * which the page gets round to it, and leaving a level keeps a page busy for longer than any pause.
 * Beside another finger that may hold for both times, so there the pause begins once the child can
 * see what the tap has brought up.
 */
export function pauseAfter(tap: Tap, at: number, downAgain: number): number {
  const { click, cameDown, drawnAt } = tap;
  if (drawnAt !== undefined) return downAgain - drawnAt;
  return Math.min(at - click.timeStamp, downAgain - cameDown);
}

/**
 * Whether a scroll, and nothing else, has moved `button` since the page last changed. An automated
 * tap scrolls to its button first; a finger that taps twice does not, so what a remark has pushed
 * up, or the game itself has scrolled to show it, is not meant here.
 */
export function onlyScrolled(button: Element, tap: Tap): boolean {
  const from = tap.stood.get(button);
  if (!from) return false;
  const now = standingOf(button);
  const moved = now.top - from.top;
  return Math.abs(moved) > PRESS_PX && Math.abs(moved + now.scrolled - from.scrolled) <= PRESS_PX;
}

/**
 * Whether (x, y) is where the finger of `tap` was: on the button as it stood. A button takes taps a
 * little outside of what is drawn, and a finger slips, so on what was not there to be chosen then
 * (`fresh`) a place just beside it is meant too; a neighbour that stood there all the time is not.
 */
export function onTheSpot({ place, click }: Tap, x: number, y: number, fresh: boolean): boolean {
  const { left, right, top, bottom } = place;
  if (x >= left && x <= right && y >= top && y <= bottom) return true;
  return fresh && Math.hypot(x - click.clientX, y - click.clientY) <= SLIP_PX;
}

/** A key of a pad that is drawn anew after every digit (`data-double-tap="again"`). */
const drawnAnew = (key: Element): boolean => key.matches?.('[data-double-tap="again"]') ?? false;

/** Whether `button` of `screen`, as it is now, is another one than the finger pressed, standing at (x, y) in its place. */
export function tookThePlace(
  button: Element,
  screen: HTMLElement,
  tap: Tap,
  x: number,
  y: number,
): boolean {
  // The same button saying the same thing is pressed again on purpose: a digit typed twice. Not a
  // wrong answer, which would miss twice with one choice, nor a place on a board (it says so).
  const once = button.matches?.('.wrong, .incorrect, [data-double-tap="once"]') ?? false;
  const same = button === tap.button || (drawnAnew(button) && drawnAnew(tap.button));
  if (same && button.textContent === tap.said && !once) return false;
  if (button !== tap.button && onlyScrolled(button, tap)) return false;
  return onTheSpot(tap, x, y, screen !== tap.screen || !tap.stood.has(button));
}
