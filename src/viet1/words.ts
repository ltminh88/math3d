// The word tables, gathered for the generators. A stage may ask about its own
// words and every earlier stage's; `wordsUpTo` is that cumulative table.

import { STAGE1_WORDS } from './words-stage1';
import { STAGE2_WORDS } from './words-stage2';
import { STAGE3_WORDS } from './words-stage3';
import { STAGE4_WORDS } from './words-stage4';
import { STAGE5_WORDS } from './words-stage5';
import { STAGE6_WORDS } from './words-stage6';
import { STAGE7_WORDS } from './words-stage7';
import { STAGE8_WORDS } from './words-stage8';
import { STAGE9_WORDS } from './words-stage9';
import { STAGE10_WORDS } from './words-stage10';
import { STAGE11_WORDS } from './words-stage11';
import { STAGE12_WORDS } from './words-stage12';
import type { VietWord } from './words-types';

export type { VietWord } from './words-types';
export {
  STAGE1_WORDS,
  STAGE2_WORDS,
  STAGE3_WORDS,
  STAGE4_WORDS,
  STAGE5_WORDS,
  STAGE6_WORDS,
  STAGE7_WORDS,
  STAGE8_WORDS,
  STAGE9_WORDS,
  STAGE10_WORDS,
  STAGE11_WORDS,
  STAGE12_WORDS,
};

export const WORDS_BY_STAGE: Readonly<Record<number, readonly VietWord[]>> = {
  1: STAGE1_WORDS,
  2: STAGE2_WORDS,
  3: STAGE3_WORDS,
  4: STAGE4_WORDS,
  5: STAGE5_WORDS,
  6: STAGE6_WORDS,
  7: STAGE7_WORDS,
  8: STAGE8_WORDS,
  9: STAGE9_WORDS,
  10: STAGE10_WORDS,
  11: STAGE11_WORDS,
  12: STAGE12_WORDS,
};

const UP_TO = new Map<number, VietWord[]>();

/** Every word learned by the end of a stage, in stage order. */
export function wordsUpTo(stage: number): VietWord[] {
  let words = UP_TO.get(stage);
  if (!words) {
    words = Object.keys(WORDS_BY_STAGE)
      .map(Number)
      .filter((n) => n <= stage)
      .sort((a, b) => a - b)
      .flatMap((n) => WORDS_BY_STAGE[n] ?? []);
    UP_TO.set(stage, words);
  }
  return words;
}
