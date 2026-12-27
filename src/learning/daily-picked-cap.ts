import type { FactKey } from './fact-key';

/**
 * Keeps the first `max` keys matching `inGroup` over all `lists` together, in place. Used before
 * the day is picked: a key cut here cannot come back by the spill or in a place `capPicked` frees.
 */
export function capLists(
  lists: readonly FactKey[][],
  inGroup: (key: FactKey) => boolean,
  max: number,
): void {
  const cut = new Set(lists.flat().filter(inGroup).slice(max));
  for (const list of lists) list.splice(0, list.length, ...list.filter((k) => !cut.has(k)));
}

/**
 * Keeps at most `max` picks matching `inGroup`, in place: each pick past the cap takes the
 * next spill key outside the group not already picked, or leaves the day when none is left.
 */
export function capPicked(
  picked: FactKey[],
  spill: readonly FactKey[],
  inGroup: (key: FactKey) => boolean,
  max: number,
): void {
  const grouped = picked.filter(inGroup);
  if (grouped.length <= max) return;
  const replacements = spill.filter((k) => !picked.includes(k) && !inGroup(k));
  for (const key of grouped.slice(max)) {
    const at = picked.indexOf(key);
    const replacement = replacements.shift();
    if (replacement === undefined) picked.splice(at, 1);
    else picked[at] = replacement;
  }
}
