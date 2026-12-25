// Case-pair letters for the LOOK workbook (self-written): reviews 1–3 (stages 4, 7, 10) drill
// the uppercase/lowercase pairs of the phonics letters taught by then (U1–U2 a–h, U3–U4 i–p,
// U5–U6 q–z). Only letters whose lowercase form looks clearly different from the uppercase are
// targets — c, o, p, s, u, v, w, x and z differ by size alone, and i/l are too easily confused
// with each other and with 1. In a review, case-pair takes one of the two spelling rounds.
import { keyWordForLetter } from '../look/look-phonics';

/** Eligible target letters from each review stage on, growing with the phonics blocks. */
const LETTERS_BY_STAGE: Readonly<Record<number, string>> = {
  4: 'abdefgh',
  7: 'abdefghjkmn',
  10: 'abdefghjkmnqrty',
};

/** Every letter whose two cases look unlike, so that pairing them is a real question. */
export const UNLIKE_CASES: readonly string[] = [...(LETTERS_BY_STAGE[10] as string)];

/** Letters a young child could mirror or rotate into the target; never its distractors. */
const CONFUSABLE_GROUPS: readonly string[] = ['bdq', 'mn', 'gq'];

/** The target letters a stage may drill (empty before review 1; scheduled in reviews 1–3). */
export function casePairLetters(stage: number): readonly string[] {
  const from = [10, 7, 4].find((first) => stage >= first);
  return from === undefined ? [] : [...(LETTERS_BY_STAGE[from] as string)];
}

/** Whether `other` could be mistaken for `letter` by shape alone. */
export function casePairConfusable(letter: string, other: string): boolean {
  return CONFUSABLE_GROUPS.some((group) => group.includes(letter) && group.includes(other));
}

/** The phonics key word for a target letter ("a" → "apple"). */
export function casePairKeyWord(letter: string): string {
  const word = keyWordForLetter(letter);
  if (!word) throw new Error(`case-pair: no key word for letter ${letter}`);
  return word;
}

export const casePairPrompt = (letter: string): string =>
  `Which letter goes with ${letter.toUpperCase()}?`;

export const casePairHint = (letter: string): string =>
  `${letter.toUpperCase()} is for ${casePairKeyWord(letter)}.`;
