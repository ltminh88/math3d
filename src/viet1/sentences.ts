// The short sentences of stages 9–12, gathered for the generators. The stage tables
// (sentences-stage9.ts … sentences-stage12.ts) are written beside this file; until one
// stands here its stage deals only the forms that need no sentence table.
import type { JobPlace } from './job-place';
import type { LongPassage } from './long-passage';
import type { NatureSentence } from './nature-sentence';
import type { Passage } from './passage';
import type { ShortSentence } from './short-sentence';
import type { DeedSentence, ThemeSentence } from './theme-sentence';

export type { ShortSentence } from './short-sentence';

export const SENTENCES_BY_STAGE: Readonly<Record<number, readonly ShortSentence[]>> = {
  9: [],
  10: [],
  11: [],
  12: [],
};

/** The sentences of one stage, or none while its table is not written yet. */
export const sentencesOf = (stage: number): readonly ShortSentence[] =>
  SENTENCES_BY_STAGE[stage] ?? [];

export type { DeedSentence, ThemeSentence } from './theme-sentence';

/** The theme sentences of stages 13–16, gathered the same way. */
export const THEME_SENTENCES_BY_STAGE: Readonly<Record<number, readonly ThemeSentence[]>> = {
  13: [],
  14: [],
  15: [],
  20: [],
};

/** The theme sentences of one stage, or none while its table is not written yet. */
export const themeSentencesOf = (stage: number): readonly ThemeSentence[] =>
  THEME_SENTENCES_BY_STAGE[stage] ?? [];

/** The deed sentences of stage 16, gathered the same way. */
export const DEED_SENTENCES_BY_STAGE: Readonly<Record<number, readonly DeedSentence[]>> = {
  16: [],
};

/** The deed sentences of one stage, or none while its table is not written yet. */
export const deedSentencesOf = (stage: number): readonly DeedSentence[] =>
  DEED_SENTENCES_BY_STAGE[stage] ?? [];

export type { Passage } from './passage';

/** The passages of stages 17 and 19, gathered the same way. */
export const PASSAGES_BY_STAGE: Readonly<Record<number, readonly Passage[]>> = {
  17: [],
  19: [],
};

/** The passages of one stage, or none while its table is not written yet. */
export const passagesOf = (stage: number): readonly Passage[] => PASSAGES_BY_STAGE[stage] ?? [];

export type { NatureSentence } from './nature-sentence';

/** The nature sentences of stage 18, gathered the same way. */
export const NATURE_SENTENCES_BY_STAGE: Readonly<Record<number, readonly NatureSentence[]>> = {
  18: [],
};

/** The nature sentences of one stage, or none while its table is not written yet. */
export const natureSentencesOf = (stage: number): readonly NatureSentence[] =>
  NATURE_SENTENCES_BY_STAGE[stage] ?? [];

export type { JobPlace } from './job-place';

/** Who works where at stage 20, gathered the same way. */
export const JOB_PLACES_BY_STAGE: Readonly<Record<number, readonly JobPlace[]>> = {
  20: [],
};

/** The jobs of one stage, or none while its table is not written yet. */
export const jobPlacesOf = (stage: number): readonly JobPlace[] => JOB_PLACES_BY_STAGE[stage] ?? [];

/** The sentences with a proper name at stage 20: the asked card is the name. */
export const NAME_SENTENCES_BY_STAGE: Readonly<Record<number, readonly ThemeSentence[]>> = {
  20: [],
};

/** The name sentences of one stage, or none while its table is not written yet. */
export const nameSentencesOf = (stage: number): readonly ThemeSentence[] =>
  NAME_SENTENCES_BY_STAGE[stage] ?? [];

export type { LongPassage } from './long-passage';

/** The long passages of stages 21–23, gathered the same way. */
export const LONG_PASSAGES_BY_STAGE: Readonly<Record<number, readonly LongPassage[]>> = {
  21: [],
  22: [],
  23: [],
};

/** The long passages of one stage, or none while its table is not written yet. */
export const longPassagesOf = (stage: number): readonly LongPassage[] =>
  LONG_PASSAGES_BY_STAGE[stage] ?? [];
