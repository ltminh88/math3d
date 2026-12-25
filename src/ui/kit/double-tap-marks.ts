import { onlyScrolled, standingOf, type Tap, tookThePlace } from './double-tap-place';

/**
 * While a tap on them counts for nothing, the buttons that have come up under the finger say that
 * they rest, so whoever asks first (a screen reader, an automated tap) waits instead of losing it.
 * The browser tells of a change of the page before it does anything else, so nobody finds such a
 * button unmarked; the clock catches what moves without a change of the page, and a screen that the
 * tap has made. The marks go after `ms`, or when the function that comes back is called.
 */
export function markWhatRests(
  shown: () => readonly HTMLElement[],
  tap: Tap,
  ms: number,
): () => void {
  const resting = new Set<Element>();
  const mark = (): void => {
    for (const screen of shown())
      for (const button of screen.querySelectorAll('button')) {
        const { left, right, top, bottom } = button.getBoundingClientRect();
        if (button.hasAttribute('aria-disabled')) continue;
        if (!tookThePlace(button, screen, tap, (left + right) / 2, (top + bottom) / 2)) continue;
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
  for (const screen of shown())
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
  const end = setTimeout(wake, ms);
  return wake;
}
