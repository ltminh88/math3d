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
 */
export function drawFresh<T>(
  draw: () => T,
  fingerprint: (item: T) => number,
  seen: readonly number[],
  maxTries = 8,
): T {
  const merged = seen.filter((fp, i) => seen.lastIndexOf(fp) === i);
  const tries = Math.max(1, maxTries);
  let best: T | undefined;
  let bestIndex = Infinity;
  for (let t = 0; t < tries; t++) {
    const item = draw();
    const index = merged.indexOf(fingerprint(item));
    if (index === -1) return item;
    if (index < bestIndex) {
      bestIndex = index;
      best = item;
    }
  }
  return best as T;
}
