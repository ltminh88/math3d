// The draw for one skill item of a practice run: fresh against the skill's
// `seen`, then the previous run of the same scope, then this run's shown items
// (mergeAvoid). With no previous run it is exactly the old draw, so a device
// that remembers nothing deals as before. A draw whose few tries all landed on
// the two runs gets a second, longer look before reusing one of their items: a
// small pool (money-recognize: 4 items, 2 a run) still reaches the items
// neither run showed. The second look is kept only when it is no newer than
// the first, so it never trades a previous-run item for one this run showed.
// Only such a draw takes more tries, so the reuse rhythm of every other draw
// stays as it was.
import { mergeAvoid } from '../learning/last-run-items';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { drawFreshItem } from './fresh-item-draw';
import { itemFingerprint } from './item-fingerprint';
import type { PracticeItem } from './practice-scene';

/** Tries of the second look (the English fresh draw's budget). */
export const LAST_RUN_DRAW_TRIES = 64;

/**
 * One item drawn around the previous run with the caller's own generator:
 * `draw(avoid, tries)` draws one candidate (the generator may shape it — the
 * fingerprint is taken after shaping, so what the child sees is what the draw
 * avoids). The first candidate whose fingerprint avoids `seen`, then the
 * previous run, then this run's shown items (mergeAvoid) wins; with no
 * previous run it is exactly the caller's first draw, so a device that
 * remembers nothing deals as before. A draw whose first pick landed on the
 * two runs gets a second, longer look before reusing one of their items,
 * kept only when it is no newer than the first (the drawRunItem rule).
 */
export function drawAroundPreviousRun<T>(
  draw: (avoid: readonly number[], maxTries: number) => T,
  fingerprint: (item: T) => number,
  seen: readonly number[],
  previous: readonly number[],
  shown: readonly number[],
): T {
  const avoid = mergeAvoid(seen, previous, shown);
  const item = draw(avoid, 8);
  if (previous.length === 0) return item;
  const fp = fingerprint(item);
  if (!previous.includes(fp) && !shown.includes(fp)) return item;
  const again = draw(avoid, LAST_RUN_DRAW_TRIES);
  return avoid.indexOf(fingerprint(again)) <= avoid.indexOf(fp) ? again : item;
}

export function drawRunItem(
  id: string,
  rng: Rng,
  tier: SkillTier,
  seen: readonly number[],
  previous: readonly number[],
  shown: readonly number[],
): PracticeItem {
  return drawAroundPreviousRun(
    (avoid, maxTries) => drawFreshItem(id, rng, tier, avoid, maxTries),
    itemFingerprint,
    seen,
    previous,
    shown,
  );
}
