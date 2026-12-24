// Fresh draw (anti-repeat): draw from a pool, re-rolling (bounded) while the
// candidate was seen recently. Pure and generic: math and English share it.

/**
 * The first candidate whose fingerprint is not in `seen`. With empty `seen`
 * this is exactly one `draw()` call. If every try hits, returns the
 * least-recently-seen candidate (smallest index in `seen`); it never loops
 * and never throws, even for a pool of one.
 *
 * `seen` is oldest first, newest last (like `FactStat.seen`), usually merged
 * with the run's own shown fingerprints. It is de-duplicated keeping the LAST
 * occurrence: a fallback item drawn earlier this run also sits in `seen`, and
 * without this its old position would make the fallback return it again.
 *
 * `triesPerDifferent` grows the budget with the distinct candidates met in
 * this draw: the loop runs to `max(maxTries, triesPerDifferent × distinct
 * met)`, so a large pool with one fresh question left is not missed just
 * because the fixed budget ran out. Zero (the default) keeps the old bound.
 */
export function drawFresh<T>(
  draw: () => T,
  fingerprint: (item: T) => number,
  seen: readonly number[],
  maxTries = 8,
  triesPerDifferent = 0,
): T {
  const merged = seen.filter((fp, i) => seen.lastIndexOf(fp) === i);
  const tries = Math.max(1, maxTries);
  let best: T | undefined;
  let bestIndex = Infinity;
  const met = new Set<number>();
  for (let t = 0; t < Math.max(tries, triesPerDifferent * met.size); t++) {
    const item = draw();
    const fp = fingerprint(item);
    const index = merged.indexOf(fp);
    if (index === -1) return item;
    met.add(fp);
    if (index < bestIndex) {
      bestIndex = index;
      best = item;
    }
  }
  return best as T;
}
