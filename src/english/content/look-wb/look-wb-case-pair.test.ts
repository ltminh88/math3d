import { describe, expect, it } from 'vitest';
import {
  casePairConfusable,
  casePairHint,
  casePairKeyWord,
  casePairLetters,
  casePairPrompt,
} from './look-wb-case-pair';

describe('case-pair letters', () => {
  it('runs only in reviews 1-3, growing with the phonics blocks', () => {
    expect(casePairLetters(4).join('')).toBe('abdefgh');
    expect(casePairLetters(7).join('')).toBe('abdefghjkmn');
    expect(casePairLetters(10).join('')).toBe('abdefghjkmnqrty');
    for (const stage of [1, 2, 3]) {
      expect(casePairLetters(stage), `stage ${stage}`).toEqual([]);
    }
    expect(casePairLetters(21).join('')).toBe('abdefghjkmnqrty');
  });

  it('only targets letters whose lowercase form differs clearly', () => {
    for (const stage of [4, 7, 10]) {
      for (const letter of casePairLetters(stage)) {
        expect('copsuvwxzil', letter).not.toContain(letter);
        expect(letter).toMatch(/^[a-z]$/);
      }
    }
  });

  it('every target has a key word starting with it, and prompt/hint name it', () => {
    for (const letter of casePairLetters(10)) {
      expect(casePairKeyWord(letter)[0]).toBe(letter);
      expect(casePairPrompt(letter)).toBe(`Which letter goes with ${letter.toUpperCase()}?`);
      expect(casePairHint(letter)).toContain(casePairKeyWord(letter));
    }
  });

  it('mirror and rotation look-alikes are confusable, plain letters are not', () => {
    expect(casePairConfusable('b', 'd')).toBe(true);
    expect(casePairConfusable('d', 'q')).toBe(true);
    expect(casePairConfusable('m', 'n')).toBe(true);
    expect(casePairConfusable('b', 'a')).toBe(false);
    expect(casePairConfusable('a', 'e')).toBe(false);
  });
});
