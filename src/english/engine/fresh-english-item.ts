// Fresh English item (question-bank E2): one round's generated item, re-rolled
// while it repeats a question the child saw lately (the skill's `seen`) or
// earlier in this run. Pure; the round, the repeat meter and tests share it.
import { drawFresh } from '../../learning/fresh-draw';
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { EnglishItem, EnglishItemKind, EnglishSkillId, EnglishUnit } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import { generateItem, type ItemVariant } from './item-generators';
import type { PlannedRound } from './item-planner';
import { withValueCheckScenes } from './items/value-check-item';
import { drawLookExOwnItem } from './look-ex-own-item-draw';

/**
 * Tries per round. English slots are small (4-6 questions for many skills), so
 * 8 tries would often miss the one fresh question left (with 8 of 9 seen, 32 tries
 * still miss about 2%, 64 about 0.05%); generating is cheap.
 */
export const ENGLISH_FRESH_TRIES = 64;

export interface FreshEnglishItem {
  readonly item: EnglishItem;
  readonly fingerprint: number;
}

/**
 * The first generated item not in `seen` (oldest first, newest last); when
 * every try hits, the least recently seen one. With empty `seen` it is exactly
 * one `generateItem` call. Throws only what `generateItem` throws.
 */
export function freshEnglishItem(
  skillId: EnglishSkillId,
  kind: EnglishItemKind,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  variant: ItemVariant,
  seen: readonly number[],
  maxTries = ENGLISH_FRESH_TRIES,
): FreshEnglishItem {
  const item = drawFresh(
    () => generateItem(skillId, kind, tier, unit, rng, variant),
    englishItemFingerprint,
    seen,
    maxTries,
    10,
  );
  return { item, fingerprint: englishItemFingerprint(item) };
}

/** `freshEnglishItem` for a planned round: its skill, kind and variant. */
export function freshPlannedItem(
  planned: PlannedRound,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  seen: readonly number[],
): FreshEnglishItem {
  // An extra-book round first draws an own-written item written for its stage and slot;
  // the pack item, when one filled the round, already won before this is called.
  const written = drawLookExOwnItem(planned, tier, unit, rng, seen);
  if (written) return written;
  const own = planned.ownFallback ?? planned;
  const variant = {
    pictureFill: planned.pictureFill === true,
    trueFalseLayout: planned.trueFalseLayout,
    extraKind: planned.extraKind,
  };
  return freshEnglishItem(own.skillId, own.kind, tier, unit, rng, variant, seen);
}

/**
 * A pack item as this play shows it. Every kind arrives complete except value-check, whose
 * scenes are the game's own drawings: the round draws three of them here, once per play, so
 * a replay of the same lesson seldom shows the same three. The stored item stays untouched.
 */
export function playablePackItem(
  item: EnglishItem,
  rng: Rng,
  seen: readonly number[] = [],
): EnglishItem {
  return item.kind === 'value-check' ? withValueCheckScenes(item, rng, seen) : item;
}
