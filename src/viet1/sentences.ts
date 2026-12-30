// The short sentences of stages 9–12, gathered for the generators from the
// stage tables beside this file (sentences-stage9.ts … sentences-stage12.ts).
// Later stages gather their tables the same way; until one stands here its
// stage deals only the forms that need no sentence table.
import { STAGE16_DEED_SENTENCES } from './deed-sentences-stage16';
import type { JobPlace } from './job-place';
import { JOB_PLACES } from './job-places';
import type { LongPassage } from './long-passage';
import type { NatureSentence } from './nature-sentence';
import { STAGE18_SENTENCES } from './nature-sentences-stage18';
import type { Passage } from './passage';
import { STAGE17_PASSAGES } from './passages-stage17';
import { STAGE19_PASSAGES } from './passages-stage19';
import { STAGE21_PASSAGES } from './passages-stage21';
import { STAGE22_PASSAGES } from './passages-stage22';
import { STAGE23_PASSAGES } from './passages-stage23';
import { STAGE9_SENTENCES } from './sentences-stage9';
import { STAGE10_SENTENCES } from './sentences-stage10';
import { STAGE11_SENTENCES } from './sentences-stage11';
import { STAGE12_SENTENCES } from './sentences-stage12';
import { STAGE20_NAME_SENTENCES, STAGE20_SENTENCES } from './sentences-stage20';
import type { ShortSentence } from './short-sentence';
import type { DeedSentence, ThemeSentence } from './theme-sentence';
import { STAGE13_THEME_SENTENCES } from './theme-sentences-stage13';
import { STAGE14_THEME_SENTENCES } from './theme-sentences-stage14';
import { STAGE15_THEME_SENTENCES } from './theme-sentences-stage15';

export type { ShortSentence } from './short-sentence';
export { STAGE9_SENTENCES, STAGE10_SENTENCES, STAGE11_SENTENCES, STAGE12_SENTENCES };

export const SENTENCES_BY_STAGE: Readonly<Record<number, readonly ShortSentence[]>> = {
  9: STAGE9_SENTENCES,
  10: STAGE10_SENTENCES,
  11: STAGE11_SENTENCES,
  12: STAGE12_SENTENCES,
};

/** The sentences of one stage, or none while its table is not written yet. */
export const sentencesOf = (stage: number): readonly ShortSentence[] =>
  SENTENCES_BY_STAGE[stage] ?? [];

export type { DeedSentence, ThemeSentence } from './theme-sentence';

/** The theme sentences of stages 13–16, gathered the same way. */
export const THEME_SENTENCES_BY_STAGE: Readonly<Record<number, readonly ThemeSentence[]>> = {
  13: STAGE13_THEME_SENTENCES,
  14: STAGE14_THEME_SENTENCES,
  15: STAGE15_THEME_SENTENCES,
  20: STAGE20_SENTENCES,
};

/** The theme sentences of one stage, or none while its table is not written yet. */
export const themeSentencesOf = (stage: number): readonly ThemeSentence[] =>
  THEME_SENTENCES_BY_STAGE[stage] ?? [];

/** The deed sentences of stage 16, gathered the same way. */
export const DEED_SENTENCES_BY_STAGE: Readonly<Record<number, readonly DeedSentence[]>> = {
  16: STAGE16_DEED_SENTENCES,
};

/** The deed sentences of one stage, or none while its table is not written yet. */
export const deedSentencesOf = (stage: number): readonly DeedSentence[] =>
  DEED_SENTENCES_BY_STAGE[stage] ?? [];

export type { Passage } from './passage';

/** The passages of stages 17 and 19, gathered the same way. */
export const PASSAGES_BY_STAGE: Readonly<Record<number, readonly Passage[]>> = {
  17: STAGE17_PASSAGES,
  19: STAGE19_PASSAGES,
};

/** The passages of one stage, or none while its table is not written yet. */
export const passagesOf = (stage: number): readonly Passage[] => PASSAGES_BY_STAGE[stage] ?? [];

export type { NatureSentence } from './nature-sentence';

/** The nature sentences of stage 18, gathered the same way. */
export const NATURE_SENTENCES_BY_STAGE: Readonly<Record<number, readonly NatureSentence[]>> = {
  18: STAGE18_SENTENCES,
};

/** The nature sentences of one stage, or none while its table is not written yet. */
export const natureSentencesOf = (stage: number): readonly NatureSentence[] =>
  NATURE_SENTENCES_BY_STAGE[stage] ?? [];

export type { JobPlace } from './job-place';

/** Who works where at stage 20, gathered the same way. */
export const JOB_PLACES_BY_STAGE: Readonly<Record<number, readonly JobPlace[]>> = {
  20: JOB_PLACES,
};

/** The jobs of one stage, or none while its table is not written yet. */
export const jobPlacesOf = (stage: number): readonly JobPlace[] => JOB_PLACES_BY_STAGE[stage] ?? [];

/** The sentences with a proper name at stage 20: the asked card is the name. */
export const NAME_SENTENCES_BY_STAGE: Readonly<Record<number, readonly ThemeSentence[]>> = {
  20: STAGE20_NAME_SENTENCES,
};

/** The name sentences of one stage, or none while its table is not written yet. */
export const nameSentencesOf = (stage: number): readonly ThemeSentence[] =>
  NAME_SENTENCES_BY_STAGE[stage] ?? [];

export type { LongPassage } from './long-passage';

/** The long passages of stages 21–23, gathered the same way. */
export const LONG_PASSAGES_BY_STAGE: Readonly<Record<number, readonly LongPassage[]>> = {
  21: STAGE21_PASSAGES,
  22: STAGE22_PASSAGES,
  23: STAGE23_PASSAGES,
};

/** The long passages of one stage, or none while its table is not written yet. */
export const longPassagesOf = (stage: number): readonly LongPassage[] =>
  LONG_PASSAGES_BY_STAGE[stage] ?? [];
