// The short sentences of stages 9–12, gathered for the generators from the
// stage tables beside this file (sentences-stage9.ts … sentences-stage12.ts).
import { STAGE9_SENTENCES } from './sentences-stage9';
import { STAGE10_SENTENCES } from './sentences-stage10';
import { STAGE11_SENTENCES } from './sentences-stage11';
import { STAGE12_SENTENCES } from './sentences-stage12';
import type { ShortSentence } from './short-sentence';
import type { DeedSentence, ThemeSentence } from './theme-sentence';
import { STAGE13_THEME_SENTENCES } from './theme-sentences-stage13';
import { STAGE14_THEME_SENTENCES } from './theme-sentences-stage14';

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
  15: [],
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
