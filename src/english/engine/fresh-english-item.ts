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
import { type AskedLetter, letterSettledFirst } from './items/letter-pick-item';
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
 * one `generateItem` call. Throws only what `generateItem` throws. `lately` is
 * what the run before and this run have shown.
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
  lately: readonly number[] = [],
): FreshEnglishItem {
  const draw = (askedLetter?: AskedLetter): FreshEnglishItem => {
    const asked = askedLetter === undefined ? variant : { ...variant, askedLetter };
    const item = drawFresh(
      () => generateItem(skillId, kind, tier, unit, rng, asked),
      englishItemFingerprint,
      seen,
      maxTries,
      10,
    );
    return { item, fingerprint: englishItemFingerprint(item) };
  };
  const whose = kind === 'letter-pick' ? letterSettledFirst(skillId, unit, rng) : undefined;
  const drawn = draw(whose);
  return whose === 'own' && lately.includes(drawn.fingerprint) ? draw('neighbour') : drawn;
}

/** `freshEnglishItem` for a planned round: its skill, kind and variant. */
export function freshPlannedItem(
  planned: PlannedRound,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  seen: readonly number[],
  lately: readonly number[] = [],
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
  const { skillId, kind } = own;
  return freshEnglishItem(skillId, kind, tier, unit, rng, variant, seen, undefined, lately);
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
