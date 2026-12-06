// Fresh-item draw (anti-repeat Phase 2): draw from a skill's pool, re-rolling
// (bounded) while the candidate was seen recently. Pure. Callers pass `seen`
// already merged with the run's own shown fingerprints (oldest first, newest
// last, like `FactStat.seen`). The re-roll rule itself is `drawFresh`.
import { drawFresh } from '../learning/fresh-draw';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from './item-fingerprint';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';

/**
 * The first candidate whose fingerprint is not in `seen`. With empty `seen`
 * this is bit-identical to `itemForSkill` (same item, same next rng value).
 * If every try hits, returns the least-recently-seen candidate; it never
 * loops and never throws, even for a pool of one.
 */
export function drawFreshItem(
  id: string,
  rng: Rng,
  tier: SkillTier,
  seen: readonly number[],
  maxTries = 8,
): PracticeItem {
  return drawFresh(() => itemForSkill(id, rng, tier), itemFingerprint, seen, maxTries);
}
