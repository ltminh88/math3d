// The last probe of a quick check, judged as soon as it is answered: a wrong
// one belongs in pending however the check ends (the X, the results button,
// or the page going), and the stamp is kept with the answers so a page
// closed before the finish still counts the check done at the next start.
import { QUICK_CHECK_MAX_ITEMS, type QuickCheckWalk } from '../learning/quick-check-plan';
import type { RunFinish } from './run-in-hand';

/** Judges the last probe if this was it; returns the pending ids and, when
 * every shown probe has its result, the finish to keep with the answers. */
export function judgedLastProbe(
  walk: QuickCheckWalk,
  firstTry: boolean,
  answered: number,
): { pending: string[]; finish?: RunFinish } {
  const done = walk.shown >= QUICK_CHECK_MAX_ITEMS;
  if (done) walk.next(firstTry);
  const pending = walk.unchecked().map((p) => p.id);
  return {
    pending,
    finish: done && answered >= walk.shown ? { quickCheckAt: Date.now(), pending } : undefined,
  };
}
