// Recent-item store (anti-repeat Phase 2): the bounded per-skill list of
// fingerprints of shown items, kept device-only on `FactStat.seen` (newest last).
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';

/** Fingerprints kept per skill (oldest first, newest last). */
export const RECENT_ITEMS_KEPT = 24;

/**
 * An English skill keeps more. One run asks the same skill up to ten times, so with 24 a stage
 * went back to its first questions after three runs while others had never been asked.
 */
export const ENGLISH_ITEMS_KEPT = 72;

/** How many of a skill's shown questions the device remembers. */
export const itemsKeptFor = (key: FactKey): number =>
  key.startsWith('sk:en-') ? ENGLISH_ITEMS_KEPT : RECENT_ITEMS_KEPT;

/**
 * Pure: returns a new stat with `fp` recorded newest-last, de-duplicated, capped at what the
 * skill of `key` keeps (without a key: `RECENT_ITEMS_KEPT`).
 */
export function rememberSeen(stat: FactStat, fp: number, key?: FactKey): FactStat {
  const kept = key === undefined ? RECENT_ITEMS_KEPT : itemsKeptFor(key);
  const seen = [...(stat.seen ?? []).filter((x) => x !== fp), fp].slice(-kept);
  return { ...stat, seen };
}
