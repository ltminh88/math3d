// Stricter rules the shared LOOK generators follow on a workbook stage (the LOOK book keeps its
// own behaviour): no two pictures on a board look alike, a first-letter round shows a unit word
// whose picture names only that word, and a reading round asks only a question the text answers
// from three choices, using words the stage has taught.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import type { EnglishUnit, EnglishWord } from '../../english-types';
import {
  LOOK_READING_TEXTS,
  type LookReadingQuestion,
  type LookReadingText,
} from '../look/look-reading-texts';
import { LOOK_WORD_BANK } from '../look/look-units';
import { bankWordsIn } from './look-wb-bank-words';
import { lookUnitWords } from './look-wb-known-words';
import { LOOK_ALIKE_FAMILIES, lookAlike } from './look-wb-look-alike-families';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

export const isLookWbUnit = (unit: Pick<EnglishUnit, 'id'>): boolean =>
  unit.id.startsWith('look-wb-unit-');

const clash = (a: EnglishWord, b: EnglishWord): boolean =>
  lookAlike(a.word, b.word) || (a.picture ?? a.word) === (b.picture ?? b.word);

/** Up to `count` words of `pool` (in its order) whose pictures are all clearly different. */
export function clearlyDifferent(
  pool: readonly EnglishWord[],
  count: number,
  taken: readonly EnglishWord[] = [],
): EnglishWord[] {
  const chosen: EnglishWord[] = [];
  for (const word of pool) {
    if (chosen.length === count) break;
    if (![...taken, ...chosen].some((other) => clash(word, other))) chosen.push(word);
  }
  return chosen;
}

/** `answer` plus `count` other words of `pool` that look nothing like it or each other. */
export function clearChoiceWords(
  answer: EnglishWord,
  count: number,
  pool: readonly EnglishWord[],
  rng: Rng,
): EnglishWord[] {
  const others = clearlyDifferent(shuffle(rng, [...pool]), count, [answer]);
  if (others.length < count) {
    throw new Error(`generateItem: need ${count} clearly different words besides ${answer.word}`);
  }
  return shuffle(rng, [answer, ...others]);
}

/** Pictures that do not name their word on their own (a bulb for "lamp", a giraffe for "zoo"). */
const UNCLEAR_PICTURES = new Set([
  // school things and toys
  'glue',
  'game',
  // people, family and the body
  'friend',
  'me',
  'family',
  'parents',
  'twins',
  'hair',
  'head',
  'body',
  // home and town
  'lamp',
  'garden',
  'park',
  'zoo',
  'cinema',
  'bridge',
  'street',
  // animals and actions
  'fly',
  'jump',
  'walk',
  'talk',
  // clothes, food and the beach
  'pants',
  'jeans',
  'sunglasses',
  'water',
  'sand',
  'starfish',
  'sandcastle',
  'mask',
]);

const sharesPicture = (word: EnglishWord): boolean =>
  LOOK_WORD_BANK.some((other) => other.word !== word.word && other.picture === word.picture);

/** A single lower-case word whose picture names it and nothing else. */
const clearlyPictured = (w: EnglishWord): boolean =>
  /^[a-z]+$/.test(w.word) &&
  w.picture !== null &&
  !UNCLEAR_PICTURES.has(w.word) &&
  !LOOK_ALIKE_FAMILIES.some((family) => family.includes(w.word)) &&
  !sharesPicture(w);

/** The fewest first-letter words a stage drills before it also takes earlier units' words. */
const FIRST_LETTER_MIN_WORDS = 4;

/**
 * First-letter words: clearly pictured words of the stage's own units, plus those of every
 * earlier unit when its own have too few (U3's jobs and U4's family look alike, so few of their
 * words qualify).
 */
export function lookWbFirstLetterPool(unit: Pick<EnglishUnit, 'stage'>): EnglishWord[] {
  const unitsUpTo = (last: number) =>
    LOOK_WB_STAGE_TABLE.filter((r) => r.stage <= last).flatMap((r) => r.wordUnits);
  const own = LOOK_WB_STAGE_TABLE.find((r) => r.stage === unit.stage)?.wordUnits ?? [];
  const units =
    own.length > 0 && poolOf(own).length < FIRST_LETTER_MIN_WORDS ? unitsUpTo(unit.stage) : own;
  return poolOf([...new Set(units)]);
}

/** Clearly pictured words of LOOK units 1–12 (the Starter's numbers and colours stay out). */
const poolOf = (units: readonly number[]): EnglishWord[] =>
  units
    .filter((n) => n > 0)
    .flatMap((n) => lookUnitWords(n))
    .filter(clearlyPictured);

export interface WorkbookReading {
  readonly lines: readonly string[];
  readonly question: LookReadingQuestion;
}

/**
 * Reading questions for a workbook stage: three choices (two would let a hint leave only the
 * answer), never "What do I like?" (the child may like a wrong choice too), and every word in
 * the text, question and choices taught by the stage. A review reads its own units' texts when
 * it has the words for one; the Starters read any.
 */
export function lookWbReadings(unit: Pick<EnglishUnit, 'stage' | 'words'>): WorkbookReading[] {
  const all = taughtReadings(unit, LOOK_READING_TEXTS);
  const own = LOOK_WB_STAGE_TABLE.find((r) => r.stage === unit.stage)?.wordUnits ?? [];
  const ownReadings = taughtReadings(
    unit,
    LOOK_READING_TEXTS.filter((text) => own.includes(text.unit)),
  );
  return ownReadings.length > 0 ? ownReadings : all;
}

function taughtReadings(
  unit: Pick<EnglishUnit, 'words'>,
  texts: readonly LookReadingText[],
): WorkbookReading[] {
  const known = new Set(unit.words.map((w) => w.word));
  const taught = (text: string) => bankWordsIn(text).every((word) => known.has(word));
  return texts.flatMap((text) =>
    text.questions
      .filter(
        (q) =>
          q.choices.length >= 3 &&
          q.prompt !== 'What do I like?' &&
          [...text.lines, q.prompt, ...q.choices].every(taught),
      )
      .map((question) => ({ lines: text.lines, question })),
  );
}
