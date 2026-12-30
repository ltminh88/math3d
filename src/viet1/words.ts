// The word table of stages 1–4, gathered for the generators. A stage may ask about its own
// words and every earlier stage's; `wordsUpTo` is that cumulative table.

import { STAGE1_WORDS } from './words-stage1';
import { STAGE2_WORDS } from './words-stage2';
import { STAGE3_WORDS } from './words-stage3';
import { STAGE4_WORDS } from './words-stage4';
import type { VietWord } from './words-types';

export type { VietWord } from './words-types';
export { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS };

export const WORDS_BY_STAGE: Readonly<Record<number, readonly VietWord[]>> = {
  1: STAGE1_WORDS,
  2: STAGE2_WORDS,
  3: STAGE3_WORDS,
  4: STAGE4_WORDS,
};

/** Every word learned by the end of a stage, in stage order. */
export function wordsUpTo(stage: number): VietWord[] {
  return [1, 2, 3, 4].filter((n) => n <= stage).flatMap((n) => WORDS_BY_STAGE[n] ?? []);
}
