// The short sentences of stages 9–12, gathered for the generators. The stage tables
// (sentences-stage9.ts … sentences-stage12.ts) are written beside this file; until one
// stands here its stage deals only the forms that need no sentence table.
import type { ShortSentence } from './short-sentence';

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

import type { ThemeSentence } from './theme-sentence';

export type { ThemeSentence } from './theme-sentence';

/** The theme sentences of stages 13–16, gathered the same way. */
export const THEME_SENTENCES_BY_STAGE: Readonly<Record<number, readonly ThemeSentence[]>> = {
  13: [],
  14: [],
};

/** The theme sentences of one stage, or none while its table is not written yet. */
export const themeSentencesOf = (stage: number): readonly ThemeSentence[] =>
  THEME_SENTENCES_BY_STAGE[stage] ?? [];
