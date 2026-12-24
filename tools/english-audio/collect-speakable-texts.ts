// Every text the English run can hand the speaker, found by generating
// items rather than reading content tables: each book's stages, each skill
// and kind the stage plays (a workbook stage plays its script), every tier,
// many seeds. Per item it takes what the run speaks: the "🔊 Nghe" prompt
// (speakTextFor, when the kind has the button), the per-line speakers
// (number-pictures story lines, read-and-answer text lines, word-search
// words), the letter pair's spoken hint and the built-sentence read-aloud.
// The kinds a CEC or LOOK stage borrows are swept like its own. Reviews and daily practice draw
// the same items from a skill's home unit, so they add no new text.

import {
  EXTRA_KIND_ITEM_KIND,
  extraKindsForUnit,
} from '../../src/english/content/extra-kinds-by-stage';
import { casePairHint } from '../../src/english/content/look-wb/look-wb-case-pair';
import { generateItem, type ItemVariant } from '../../src/english/engine/item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../../src/english/engine/item-planner';
import { lookExOwnSpeakableTexts } from '../../src/english/engine/look-ex-own-item';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import type { EnglishBookId, EnglishItem, EnglishItemKind } from '../../src/english/english-types';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { kindTraits } from '../../src/ui/english/english-kind-traits';
import { speakTextFor } from '../../src/ui/english/english-widget-mount';

export interface SpeakableText {
  readonly book: EnglishBookId;
  readonly text: string;
  /** Where it came from, for the failure message ("look stage 3 listen-pick-picture"). */
  readonly from: string;
}

interface Slot {
  readonly skillId: Parameters<typeof generateItem>[0];
  readonly kind: EnglishItemKind;
  readonly variant: ItemVariant;
}

const TIERS: readonly SkillTier[] = [1, 2, 3];

/** The texts one item can make the speaker say. */
export function speakableTextsOf(item: EnglishItem): string[] {
  const texts: string[] = [];
  if (kindTraits(item.kind).speakPrompt) texts.push(speakTextFor(item));
  if (item.kind === 'number-pictures') texts.push(...item.lines);
  if (item.kind === 'read-and-answer') texts.push(...item.text);
  if (item.kind === 'word-search') texts.push(...item.words.map((w) => w.word));
  if (item.kind === 'sentence-builder') texts.push(`${item.cards.join(' ')}.`);
  if (item.kind === 'case-pair') texts.push(casePairHint(item.letter));
  return texts.filter((t) => t.trim() !== '');
}

function slotsOf(book: EnglishBookId, stage: number): Slot[] {
  const unit = ENGLISH_BOOKS[book].unitForStage(stage);
  if (unit.script) {
    return unit.script.map((s) => ({
      skillId: s.ownFallback?.skillId ?? s.skillId,
      kind: s.ownFallback?.kind ?? s.kind,
      variant: {
        pictureFill: s.ownFallback ? false : s.pictureFill === true,
        ...(s.trueFalseLayout ? { trueFalseLayout: s.trueFalseLayout } : {}),
      },
    }));
  }
  const lent = extraKindsForUnit(book, unit);
  return unit.skillIds.filter(isEnglishSkillPlannable).flatMap((skillId): Slot[] => [
    ...kindsForSkill(skillId).map((kind) => ({ skillId, kind, variant: {} })),
    ...(lent[skillId] ?? []).map((extraKind) => ({
      skillId,
      kind: EXTRA_KIND_ITEM_KIND[extraKind],
      variant: { extraKind },
    })),
  ]);
}

/** Every distinct (book, text) the run can speak, over `seeds` seeds per slot and tier. */
export function collectSpeakableTexts(seeds: number): SpeakableText[] {
  const found = new Map<string, SpeakableText>();
  for (const book of Object.keys(ENGLISH_BOOKS) as EnglishBookId[]) {
    for (let stage = 1; stage <= ENGLISH_BOOKS[book].stages; stage++) {
      const unit = ENGLISH_BOOKS[book].unitForStage(stage);
      if (unit.words.length === 0) continue;
      for (const slot of slotsOf(book, stage)) {
        for (const tier of TIERS) {
          for (let seed = 0; seed < seeds; seed++) {
            let item: EnglishItem;
            try {
              const rng = mulberry32(seed * 7919 + stage * 131 + tier);
              item = generateItem(slot.skillId, slot.kind, tier, unit, rng, slot.variant);
            } catch (error) {
              // A slot the unit cannot fill is never planned for it (the run's own guard).
              if (error instanceof Error && error.message.startsWith('generateItem:')) break;
              throw error;
            }
            for (const text of speakableTextsOf(item)) {
              const key = `${book}\u0000${text}`;
              if (!found.has(key)) {
                found.set(key, { book, text, from: `${book} stage ${stage} ${slot.kind}` });
              }
            }
          }
        }
      }
    }
  }
  // The extra book's own-written items are written payloads, not generated, so the seed
  // sweep above never meets them; list their spoken texts directly.
  for (const own of lookExOwnSpeakableTexts()) {
    const key = `look-ex\u0000${own.text}`;
    if (!found.has(key)) {
      found.set(key, {
        book: 'look-ex',
        text: own.text,
        from: `look-ex stage ${own.stage} ${own.kind}`,
      });
    }
  }
  return [...found.values()];
}
