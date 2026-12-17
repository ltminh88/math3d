// The extra book's own-written items at play time: build the existing item shape from a
// written payload, and draw one for a planned round when no pack item filled it. The draw
// only opens for an extra-book unit and only for the round's effective skill + kind (the
// slot's own fallback where it has one); an entry the child has not seen lately wins over
// the generated pool, and when every entry is seen the generated pool plays as before, so
// the other books' items never change.
import { mulberry32, pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { lookWordByName } from '../content/look/look-units';
import type { LookExOwnEntry } from '../content/look-ex/look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS } from '../content/look-ex/look-ex-own-items';
import { isLookExUnit } from '../content/look-ex/look-ex-stage-table';
import { colorByTextSentence } from '../content/look-wb/look-wb-color-by-text';
import { WORD_SEARCH_PICTURE_NEEDS_WORD } from '../content/look-wb/look-wb-word-search-words';
import type { EnglishItem, EnglishUnit } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import type { FreshEnglishItem } from './fresh-english-item';
import type { PlannedRound } from './item-planner';
import { blockLetters, letterChoices } from './items/item-shared';
import { validateLookExOwnEntry } from './look-ex-own-item-validate';
import { buildWordSearchGrid } from './word-search-grid';

function pictureOf(word: string): string {
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`look-ex own item: no LOOK picture for "${word}"`);
  return picture;
}

const choice = (word: string) => ({ word, picture: pictureOf(word) });

/** The existing item shape one written payload plays as. */
export function buildLookExOwnItem(entry: LookExOwnEntry, tier: SkillTier, rng: Rng): EnglishItem {
  validateLookExOwnEntry(entry);
  const base = { skillId: entry.skillId, source: 'own' as const };
  switch (entry.kind) {
    case 'letter-pick': {
      const answer = entry.word[0] as string;
      return {
        ...base,
        kind: entry.kind,
        prompt: entry.word,
        choices: letterChoices(answer, tier, blockLetters(entry.skillId), rng),
        answer,
        picture: pictureOf(entry.word),
      };
    }
    case 'order-words':
      return {
        ...base,
        kind: entry.kind,
        words: [...entry.word],
        picture: pictureOf(entry.word),
      };
    case 'match-pairs':
      return {
        ...base,
        kind: entry.kind,
        pairs: entry.words.map((word, i) => ({
          word: entry.sentences?.[i] ?? word,
          picture: pictureOf(word),
        })),
      };
    case 'sentence-builder':
      return {
        ...base,
        kind: entry.kind,
        cards: entry.sentence.replace(/\.$/, '').split(' '),
        picture: pictureOf(entry.word),
        showPicture: rng() < 0.5,
      };
    case 'read-and-answer':
      return {
        ...base,
        kind: entry.kind,
        text: entry.text,
        question: entry.question,
        choices: shuffle(rng, [...entry.choices]),
        answer: entry.answer,
      };
    case 'color-by-text': {
      const colors = shuffle(rng, [entry.color, ...entry.colorDistractors]).map(choice);
      const objects = shuffle(rng, [entry.object, ...entry.objectDistractors]).map(choice);
      return {
        ...base,
        kind: entry.kind,
        sentence: colorByTextSentence({
          minStage: 0,
          object: entry.object,
          objectDistractors: entry.objectDistractors,
          color: entry.color,
          colorDistractors: entry.colorDistractors,
        }),
        colors,
        objects,
        answerColor: colors.findIndex((c) => c.word === entry.color),
        answerObject: objects.findIndex((o) => o.word === entry.object),
      };
    }
    case 'true-false':
      return {
        ...base,
        kind: entry.kind,
        pictures: entry.pictureWords.map(pictureOf),
        sentence: entry.sentence,
        answer: entry.answer,
      };
    case 'fill-pattern':
      return {
        ...base,
        kind: entry.kind,
        sentence: entry.sentence,
        blankIndex: entry.blankIndex,
        options: shuffle(rng, [...entry.options]),
        ...(entry.question ? { question: entry.question } : {}),
        ...(entry.pictureWord ? { picture: pictureOf(entry.pictureWord) } : {}),
      };
    case 'word-search': {
      const size = entry.words.length === 5 ? 7 : 6;
      const { rows, placements } = buildWordSearchGrid([...entry.words], size, rng);
      return {
        ...base,
        kind: entry.kind,
        rows,
        words: entry.words.map((word) => {
          const at = placements.find((p) => p.word === word);
          if (!at) throw new Error(`look-ex own item: "${word}" was not placed`);
          return { word, picture: pictureOf(word), row: at.row, col: at.col, across: at.across };
        }),
        showWords:
          rng() < 0.5 || entry.words.some((w) => WORD_SEARCH_PICTURE_NEEDS_WORD.includes(w)),
      };
    }
  }
}

/** Every text one entry can make the speaker say, for the clip collector. */
export function lookExOwnEntryTexts(entry: LookExOwnEntry): string[] {
  switch (entry.kind) {
    case 'letter-pick':
    case 'order-words':
      return [entry.word];
    case 'match-pairs':
      return entry.sentences ? [...entry.sentences] : [...entry.words];
    case 'word-search':
      return [...entry.words];
    case 'sentence-builder':
      return [entry.sentence.endsWith('.') ? entry.sentence : `${entry.sentence}.`];
    case 'read-and-answer':
      return [...entry.text, entry.question];
    case 'color-by-text':
      return [
        colorByTextSentence({
          minStage: 0,
          object: entry.object,
          objectDistractors: entry.objectDistractors,
          color: entry.color,
          colorDistractors: entry.colorDistractors,
        }),
      ];
    case 'true-false':
      return [entry.sentence];
    case 'fill-pattern': {
      const sentence = entry.sentence.join(' ');
      return [entry.question ? `${entry.question} ${sentence}` : sentence];
    }
  }
}

/** Every own-written text with where it came from, for the clip collector and coverage. */
export function lookExOwnSpeakableTexts(): { stage: number; kind: string; text: string }[] {
  return LOOK_EX_OWN_ITEMS.flatMap((entry) =>
    lookExOwnEntryTexts(entry).map((text) => ({ stage: entry.stage, kind: entry.kind, text })),
  );
}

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
  const own = planned.ownFallback ?? planned;
  return (
    entry.stage === unit.stage &&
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
  const fresh = fitting.filter((entry) => !seen.includes(entryFingerprint(entry, tier)));
  if (fresh.length === 0) return null;
  const item = buildLookExOwnItem(pick(rng, fresh), tier, rng);
  return { item, fingerprint: englishItemFingerprint(item) };
}
