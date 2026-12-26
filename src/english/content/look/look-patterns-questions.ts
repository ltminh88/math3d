// The Look question patterns, merged from the two split files
// (look-patterns-questions-u1-u6.ts holds the Starter bank + units 1–6,
// look-patterns-questions-u7-u12.ts holds units 7–12). This file only merges
// and re-exports the old names, so no other import changes.
import type { LookPatternSentence } from './look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES_MORE_U1_U6,
  LOOK_STARTER_PATTERN_SENTENCES_MORE,
} from './look-patterns-questions-more-u1-u6';
import { LOOK_PATTERN_QUESTION_SENTENCES_MORE_U7_U12 } from './look-patterns-questions-more-u7-u12';
import {
  LOOK_PATTERN_QUESTION_SENTENCES_U1_U6,
  LOOK_STARTER_PATTERN_SENTENCES as LOOK_STARTER_PATTERN_SENTENCES_FIRST,
} from './look-patterns-questions-u1-u6';
import { LOOK_PATTERN_QUESTION_SENTENCES_U7_U12 } from './look-patterns-questions-u7-u12';

export const LOOK_STARTER_PATTERN_SENTENCES: readonly LookPatternSentence[] = [
  ...LOOK_STARTER_PATTERN_SENTENCES_FIRST,
  ...LOOK_STARTER_PATTERN_SENTENCES_MORE,
];

/** Unit number (1–12) → its question-form sentences. */
export const LOOK_PATTERN_QUESTION_SENTENCES: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  ...Object.fromEntries(
    Object.entries(LOOK_PATTERN_QUESTION_SENTENCES_U1_U6).map(([unit, sentences]) => [
      unit,
      [...sentences, ...(LOOK_PATTERN_QUESTION_SENTENCES_MORE_U1_U6[Number(unit)] ?? [])],
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(LOOK_PATTERN_QUESTION_SENTENCES_U7_U12).map(([unit, sentences]) => [
      unit,
      [...sentences, ...(LOOK_PATTERN_QUESTION_SENTENCES_MORE_U7_U12[Number(unit)] ?? [])],
    ]),
  ),
};

/** All Look question-form sentences, flat (for the schema test's spelling sweep). */
export const LOOK_PATTERN_QUESTION_SENTENCE_LIST: readonly LookPatternSentence[] = Object.values(
  LOOK_PATTERN_QUESTION_SENTENCES,
).flat();
