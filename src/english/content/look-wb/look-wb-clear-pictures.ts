// Which LOOK words a workbook board or first-letter round may show by picture alone. A word board
// (match, listen) leaves out words whose picture shows something else (a car for "driver", an egg
// for "kitchen"); a first-letter round is stricter still: its word must be the only one the
// picture could name.
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { LOOK_WORD_BANK } from '../look/look-units';
import { lookUnitWords } from './look-wb-known-words';
import { LOOK_ALIKE_FAMILIES } from './look-wb-look-alike-families';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

/** Words whose picture shows something else (🚗 for driver, 🦒 for zoo, ⏳ for sand). */
const PICTURE_SHOWS_SOMETHING_ELSE = new Set([
  // school things and people
  'glue',
  'classroom',
  'driver',
  'classmate',
  'me',
  'twins',
  // the body and home
  'hair',
  'head',
  'body',
  'kitchen',
  'lamp',
  'garden',
  // town, animals and actions
  'park',
  'zoo',
  'fly',
  'jump',
  // clothes and the beach
  'sunglasses',
  'sand',
  'starfish',
  'sandcastle',
  'mask',
]);

/** Pictures that also fit another word too well to name a first letter (a person for friend). */
const UNCLEAR_PICTURES = new Set([
  ...PICTURE_SHOWS_SOMETHING_ELSE,
  'game',
  'friend',
  'family',
  'parents',
  'cinema',
  'bridge',
  'street',
  'walk',
  'talk',
  'pants',
  'jeans',
  'water',
]);

/** A word a match or listen board may show: it has a picture, and the picture shows the word. */
export const clearOnBoard = (word: EnglishWord): boolean =>
  word.picture !== null && !PICTURE_SHOWS_SOMETHING_ELSE.has(word.word);

/** A workbook word board's words: a unit words skill keeps only words clear on a board. */
export function lookWbBoardWords(skillId: EnglishSkillId, words: EnglishWord[]): EnglishWord[] {
  return /^en-look-u\d+-words$/.test(skillId) ? words.filter(clearOnBoard) : words;
}

const sharesPicture = (word: EnglishWord): boolean =>
  LOOK_WORD_BANK.some((other) => other.word !== word.word && other.picture === word.picture);

/** A single lower-case word whose picture names it and nothing else. */
const clearlyPictured = (w: EnglishWord): boolean =>
  /^[a-z]+$/.test(w.word) &&
  w.picture !== null &&
  !UNCLEAR_PICTURES.has(w.word) &&
  !LOOK_ALIKE_FAMILIES.some((family) => family.includes(w.word)) &&
  !sharesPicture(w);

/** Clearly pictured words of LOOK units 1–12 in unit order, once each (no Starter words). */
const poolOf = (units: readonly number[]): EnglishWord[] => {
  const words = units.filter((n) => n > 0).flatMap((n) => lookUnitWords(n));
  return words.filter(
    (w, i) => clearlyPictured(w) && words.findIndex((o) => o.word === w.word) === i,
  );
};

/** The fewest first-letter words a stage drills. */
export const FIRST_LETTER_MIN_WORDS = 4;

/**
 * First-letter words: the clearly pictured words of the stage's own units, topped up to 4 with
 * the most recent earlier units' words when its own are fewer (U3's jobs and U4's family look
 * alike, so few of their words qualify).
 */
export function lookWbFirstLetterPool(unit: Pick<EnglishUnit, 'stage'>): EnglishWord[] {
  const row = LOOK_WB_STAGE_TABLE.find((r) => r.stage === unit.stage);
  const own = poolOf(row?.wordUnits ?? []);
  if (own.length === 0 || own.length >= FIRST_LETTER_MIN_WORDS) return own;
  const earlierUnits = [
    ...new Set(LOOK_WB_STAGE_TABLE.filter((r) => r.stage < unit.stage).flatMap((r) => r.wordUnits)),
  ].sort((a, b) => b - a);
  const extra = poolOf(earlierUnits).filter((w) => !own.some((o) => o.word === w.word));
  return [...own, ...extra.slice(0, FIRST_LETTER_MIN_WORDS - own.length)];
}
