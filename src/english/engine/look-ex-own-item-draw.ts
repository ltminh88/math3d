// Drawing one own-written extra-book item for a planned round: the draw only opens for an
// extra-book unit and only for the round's effective skill + kind (the slot's own fallback
// where it has one); an entry the child has not seen lately wins over the generated pool,
// and when every entry is seen the generated pool plays as before, so the other books'
// items never change.
import { mulberry32, pick, type Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { LookExOwnEntry } from '../content/look-ex/look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS } from '../content/look-ex/look-ex-own-items';
import { isLookExUnit } from '../content/look-ex/look-ex-stage-table';
import type { EnglishUnit } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import type { FreshEnglishItem } from './fresh-english-item';
import type { PlannedRound } from './item-planner';
import { buildLookExOwnItem } from './look-ex-own-item';

/** Fingerprints are built once per entry and tier, not rebuilt on every draw. */
const fingerprintCache = new Map<string, number>();
function entryFingerprint(entry: LookExOwnEntry, tier: SkillTier): number {
  const key = `${tier}:${JSON.stringify(entry)}`;
  let fingerprint = fingerprintCache.get(key);
  if (fingerprint === undefined) {
    fingerprint = englishItemFingerprint(buildLookExOwnItem(entry, tier, mulberry32(1)));
    fingerprintCache.set(key, fingerprint);
  }
  return fingerprint;
}

/**
 * Whether one entry may fill one planned round of its stage's unit: the round's effective
 * skill + kind (the slot's own fallback where it has one), and a picture-fill round only
 * takes an entry written with its picture — unless the fallback plays another kind, which
 * the picture gate does not apply to. The draw and the content tests share this one rule.
 */
export function fitsPlannedRound(
  entry: LookExOwnEntry,
  planned: Pick<PlannedRound, 'skillId' | 'kind' | 'pictureFill' | 'ownFallback'>,
  unit: Pick<EnglishUnit, 'stage'>,
): boolean {
  if (entry.stage !== unit.stage) return false;
  // A picture-fill slot whose generated pool cannot serve it falls back to another kind,
  // but an own-written picture fill for the slot itself still fits (and wins in the draw).
  if (
    planned.pictureFill === true &&
    entry.kind === 'fill-pattern' &&
    entry.skillId === planned.skillId
  ) {
    return true;
  }
  const own = planned.ownFallback ?? planned;
  return (
    entry.skillId === own.skillId &&
    entry.kind === own.kind &&
    (planned.pictureFill !== true ||
      own.kind !== 'fill-pattern' ||
      (entry.kind === 'fill-pattern' && entry.pictureWord !== undefined))
  );
}

/**
 * One own-written item for a planned extra-book round, or null when the unit is not the
 * extra book, no entry fits the round's effective skill + kind, or every fitting entry is
 * in `seen` (the generated pool then plays). Scoring stays with the slot: the caller
 * records the planned skill, whatever skill the entry carries.
 */
export function drawLookExOwnItem(
  planned: PlannedRound,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  seen: readonly number[],
): FreshEnglishItem | null {
  if (!isLookExUnit(unit)) return null;
  const fitting = LOOK_EX_OWN_ITEMS.filter((entry) => fitsPlannedRound(entry, planned, unit));
  const unseen = fitting.filter((entry) => !seen.includes(entryFingerprint(entry, tier)));
  const pictured = unseen.filter(
    (entry) => entry.kind === 'fill-pattern' && entry.pictureWord !== undefined,
  );
  const fresh = planned.pictureFill === true && pictured.length > 0 ? pictured : unseen;
  if (fresh.length === 0) return null;
  const item = buildLookExOwnItem(pick(rng, fresh), tier, rng);
  return { item, fingerprint: englishItemFingerprint(item) };
}
