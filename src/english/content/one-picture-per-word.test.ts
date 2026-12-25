// A picture stands in cells of 48 px on a low phone. Two signs side by side (a 1 and a 2 for twelve)
// broke into two rows there: the row of answers was twice as high and pushed the meanings out.
import { describe, expect, it } from 'vitest';
import type { EnglishWord } from '../english-types';
import { LOOK_WORD_BANK } from './look/look-units';
import { ENGLISH_WORD_BANK } from './word-bank';

const signs = new Intl.Segmenter('en', { granularity: 'grapheme' });

/** The words whose picture is more than one sign and no drawing. */
const inSeveralSigns = (bank: readonly EnglishWord[]): string[] =>
  bank.flatMap(({ word, picture }) =>
    picture && !picture.startsWith('data:') && [...signs.segment(picture)].length > 1
      ? [`${word} ${picture}`]
      : [],
  );

describe('the picture of a word is one sign or one drawing', () => {
  it('in the CEC bank', () => {
    expect(inSeveralSigns(ENGLISH_WORD_BANK)).toEqual([]);
  });

  it('in the LOOK bank', () => {
    expect(inSeveralSigns(LOOK_WORD_BANK)).toEqual([]);
  });
});
