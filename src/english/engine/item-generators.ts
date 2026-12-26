// Item generators (Phase 1B, pure; 2A banks; Phase 4 Look banks): build one
// `EnglishItem` from a stage unit's own words. The per-kind generators live
// in `items/` (one file per kind); this module is the dispatch plus the
// re-exports existing importers use. Tier rules: tier 1 = 3 choices, tier 2 =
// 4 choices with a confusable letter (b/d, p/q) on letter-pick, tier 3 =
// listen-only on listen-pick-picture. The four expansion kinds dispatch to
// stubs owned by 3A/3B — the planner never yields them until their stage
// maps are filled, so the stubs are unreachable in a run.
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { EXTRA_KIND_ITEM_KIND, type ExtraKind } from '../content/extra-kinds-by-stage';
import type {
  EnglishItem,
  EnglishItemKind,
  EnglishSkillId,
  EnglishUnit,
  TrueFalseLayout,
} from '../english-types';
import { kindsForSkill } from './item-planner';
import { casePairItem } from './items/case-pair-item';
import { colorByTextItem } from './items/color-by-text-item';
import { extraKindItem } from './items/extra-kind-items';
import { fillPatternItem } from './items/fill-pattern-item';
import { initialSoundItem } from './items/initial-sound-item';
import { CONFUSABLE_LETTER, poolFor } from './items/item-shared';
import { type AskedLetter, letterPickItem } from './items/letter-pick-item';
import { listenPickPictureItem } from './items/listen-pick-picture-item';
import { listenSentenceItem } from './items/listen-sentence-item';
import { CAN_YOU_FILL_SKILL, canYouPictureFillItem } from './items/look-can-you-picture-fill';
import { matchPairsItem } from './items/match-pairs-item';
import { numberPicturesItem } from './items/number-pictures-item';
import { orderWordsItem } from './items/order-words-item';
import { pictureFillItem } from './items/picture-fill-item';
import { placeStickerItem } from './items/place-sticker-item';
import { readAnswerItem } from './items/read-answer-item';
import { sentenceBuilderItem } from './items/sentence-builder-item';
import { sentenceMatchItem } from './items/sentence-match-item';
import { spellLettersItem } from './items/spell-letters-item';
import { traceLetterItem } from './items/trace-letter-item';
import { trueFalseItem } from './items/true-false-item';
import { wordSearchItem } from './items/word-search-item';

export { CONFUSABLE_LETTER, poolFor };

/** A workbook script's variant of a kind (a fill that shows the answer's picture). */
export interface ItemVariant {
  readonly pictureFill?: boolean;
  readonly trueFalseLayout?: TrueFalseLayout;
  /** A workbook kind lent to this stage, built from the skill's own words. */
  readonly extraKind?: ExtraKind;
  /** Whose words a one-letter stage's first-letter question uses; tossed for when absent. */
  readonly askedLetter?: AskedLetter;
}

/** Build one item of `kind` for `skillId` at `tier` from the unit's own words. */
export function generateItem(
  skillId: EnglishSkillId,
  kind: EnglishItemKind,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
  variant: ItemVariant = {},
): EnglishItem {
  if (variant.extraKind !== undefined) {
    if (EXTRA_KIND_ITEM_KIND[variant.extraKind] !== kind) {
      throw new Error(`generateItem: ${variant.extraKind} does not ride ${kind}`);
    }
    return extraKindItem(variant.extraKind, skillId, unit, rng);
  }
  if (!kindsForSkill(skillId).includes(kind)) {
    throw new Error(`generateItem: ${skillId} cannot make ${kind}`);
  }
  switch (kind) {
    case 'letter-pick':
      return letterPickItem(skillId, tier, unit, rng, variant.askedLetter);
    case 'listen-pick-picture':
      return listenPickPictureItem(skillId, tier, unit, rng);
    case 'match-pairs':
      if (skillId === 'en-lwb-sentence-match') return sentenceMatchItem(skillId, unit, rng);
      return matchPairsItem(skillId, unit, rng);
    case 'order-words':
      if (skillId === 'en-lwb-spell') return spellLettersItem(skillId, unit, rng);
      return orderWordsItem(skillId, unit, rng);
    case 'fill-pattern':
      if (variant.pictureFill) return pictureFillItem(skillId, rng);
      if (skillId === CAN_YOU_FILL_SKILL) return canYouPictureFillItem(rng);
      return fillPatternItem(skillId, tier, unit, rng);
    case 'trace-letter':
      return traceLetterItem(skillId, tier, unit, rng);
    case 'listen-choose-sentence':
      return listenSentenceItem(skillId, tier, unit, rng);
    case 'read-and-answer':
      return readAnswerItem(skillId, tier, unit, rng);
    case 'same-initial-sound':
      return initialSoundItem(skillId, tier, unit, rng);
    case 'true-false':
      return trueFalseItem(skillId, unit, rng, variant.trueFalseLayout);
    case 'number-pictures':
      return numberPicturesItem(skillId, unit, rng);
    case 'word-search':
      return wordSearchItem(skillId, unit, rng);
    case 'sentence-builder':
      return sentenceBuilderItem(skillId, unit, rng);
    case 'place-sticker':
      return placeStickerItem(skillId, unit, rng);
    case 'color-by-text':
      return colorByTextItem(skillId, unit, rng);
    case 'case-pair':
      return casePairItem(skillId, unit, rng);
    case 'value-check':
      // The sentence lives only in the pack; a round without one plays its own fallback.
      throw new Error('generateItem: value-check comes only from the pack');
  }
}
