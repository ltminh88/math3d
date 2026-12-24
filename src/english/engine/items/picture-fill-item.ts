// Picture fill (LOOK workbook, pure): a LOOK unit pattern sentence with its last word blank and a
// prompt picture of that word. The options are words only, all from sentences of the same frame
// ("It's a ___"), so the child must read them to find the one the picture shows. The answer's
// picture shows it and nothing else; no wrong option is its look-alike, shares its picture, or is
// a place it is in or a place in it (a kitchen is in the house), so only one option is true.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import {
  LOOK_PATTERN_SENTENCES,
  type LookPatternSentence,
  lookBlankWord,
} from '../../content/look/look-patterns';
import { lookWordByName } from '../../content/look/look-units';
import { clearOnBoard } from '../../content/look-wb/look-wb-clear-pictures';
import { PICTURE_FILL_UNITS } from '../../content/look-wb/look-wb-kind-support';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import type { EnglishItem, EnglishSkillId } from '../../english-types';

export const PICTURE_FILL_OPTIONS = 3;

/** A LOOK question its picture fill cannot answer, and the one it asks instead ("This is my
 * train." says what the toy is, not whose it is). */
export const PICTURE_FILL_QUESTIONS: Readonly<Record<string, string>> = {
  'Whose toy is this?': 'What toy is this?',
};

/** The bank word a blank stands for: itself, or its singular ("shops" → "shop"). */
const bankWord = (word: string): string => (lookWordByName(word) ? word : word.replace(/s$/, ''));

const pictureOf = (word: string): string | null => lookWordByName(bankWord(word))?.picture ?? null;

/** A blank word the prompt picture shows clearly (not 🙂 for head, 🍳 for kitchen). */
const clearlyPictured = (word: string): boolean => {
  const entry = lookWordByName(bankWord(word));
  return entry !== undefined && clearOnBoard(entry);
};

/** Places that hold other blank words: "It's in the house." is also true of a kitchen, and a
 * house picture also shows its kitchen. */
const CONTAINS: Readonly<Record<string, readonly string[]>> = {
  house: ['kitchen', 'bedroom', 'bathroom', 'living room', 'room', 'bath', 'shower', 'cabinet'],
  face: ['eye', 'mouth'],
};

const holds = (place: string, word: string): boolean =>
  CONTAINS[bankWord(place)]?.includes(bankWord(word)) ?? false;

const frameOf = (sentence: LookPatternSentence): string => sentence.words.slice(0, -1).join(' ');

/** A wrong option the answer's picture cannot be mistaken for. */
export function pictureFillWrongWordOk(answer: string, word: string): boolean {
  const picture = pictureOf(word);
  return (
    word !== answer &&
    picture !== null &&
    picture !== pictureOf(answer) &&
    !lookAlike(bankWord(word), bankWord(answer)) &&
    !holds(word, answer) &&
    !holds(answer, word)
  );
}

const wrongWordsCache = new WeakMap<LookPatternSentence, string[]>();

/** Same-frame blank words the picture cannot be mistaken for (computed once per sentence). */
export function pictureFillWrongWords(sentence: LookPatternSentence): string[] {
  const cached = wrongWordsCache.get(sentence);
  if (cached) return cached;
  const answer = lookBlankWord(sentence);
  const frame = frameOf(sentence);
  const bank =
    Object.values(LOOK_PATTERN_SENTENCES).find((sentences) => sentences.includes(sentence)) ?? [];
  const words = bank.filter((s) => frameOf(s) === frame).map(lookBlankWord);
  const wrong = [...new Set(words)].filter((word) => pictureFillWrongWordOk(answer, word));
  wrongWordsCache.set(sentence, wrong);
  return wrong;
}

const sentencesCache = new Map<number, LookPatternSentence[]>();

/** The sentences of a unit that can make a picture fill (computed once per unit). */
export function pictureFillSentences(unitNumber: number): LookPatternSentence[] {
  const cached = sentencesCache.get(unitNumber);
  if (cached) return cached;
  const bank = PICTURE_FILL_UNITS.includes(unitNumber)
    ? (LOOK_PATTERN_SENTENCES[unitNumber] ?? [])
    : [];
  const sentences = bank.filter(
    (s) =>
      clearlyPictured(lookBlankWord(s)) &&
      pictureFillWrongWords(s).length >= PICTURE_FILL_OPTIONS - 1,
  );
  sentencesCache.set(unitNumber, sentences);
  return sentences;
}

export function pictureFillItem(skillId: EnglishSkillId, rng: Rng): EnglishItem {
  const unitNumber = Number(/^en-look-u(\d+)-pattern$/.exec(skillId)?.[1]);
  const sentences = pictureFillSentences(unitNumber);
  if (sentences.length === 0) throw new Error(`picture fill: not supported for ${skillId}`);
  const picked = pick(rng, sentences);
  const answer = lookBlankWord(picked);
  const wrong = shuffle(rng, pictureFillWrongWords(picked));
  return {
    kind: 'fill-pattern',
    skillId,
    source: 'own',
    sentence: [...picked.words],
    blankIndex: picked.words.length - 1,
    options: shuffle(rng, [answer, ...wrong.slice(0, PICTURE_FILL_OPTIONS - 1)]),
    picture: pictureOf(answer) as string,
    question: PICTURE_FILL_QUESTIONS[picked.question] ?? picked.question,
  };
}
