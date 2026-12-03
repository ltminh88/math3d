import type { FactKey } from './fact-key';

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
