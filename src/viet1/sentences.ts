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
