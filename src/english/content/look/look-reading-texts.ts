// The Look reading texts (Phase 2B, self-written), stored by unit in
// look-reading-texts-u1-u6.ts and look-reading-texts-u7-u12.ts: each a small
// own scene about the unit's topic — never a paraphrase of the book's
// reading pages. Each text is 2–3 lines of ≤ 6 words, present tense, with
// words only from the unit + earlier banks + the phonics words + the
// function-word allowlist (see the schema test); each question has 2–3
// choices and exactly one correct answer. 3B turns each question into one
// read-and-answer item (one line per speaker button).
import { LOOK_READING_TEXTS_MORE_U1_U6 } from './look-reading-texts-more-u1-u6';
import { LOOK_READING_TEXTS_MORE_U7_U12 } from './look-reading-texts-more-u7-u12';
import { LOOK_READING_TEXTS_U1_U6 } from './look-reading-texts-u1-u6';
import { LOOK_READING_TEXTS_U7_U12 } from './look-reading-texts-u7-u12';

export interface LookReadingQuestion {
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly answer: string;
}

export interface LookReadingText {
  readonly unit: number;
  readonly lines: readonly string[];
  readonly questions: readonly LookReadingQuestion[];
}

/** Every reading text, ordered by unit (1–12). */
export const LOOK_READING_TEXTS: readonly LookReadingText[] = [
  ...[...LOOK_READING_TEXTS_U1_U6, ...LOOK_READING_TEXTS_MORE_U1_U6].sort(
    (a, b) => a.unit - b.unit,
  ),
  ...[...LOOK_READING_TEXTS_U7_U12, ...LOOK_READING_TEXTS_MORE_U7_U12].sort(
    (a, b) => a.unit - b.unit,
  ),
];

/** The reading texts of one unit (empty for a unit that has none). */
export function lookReadingTextsForUnit(unit: number): readonly LookReadingText[] {
  return LOOK_READING_TEXTS.filter((text) => text.unit === unit);
}
