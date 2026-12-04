import { describe, expect, it } from 'vitest';
import { wordSearchTap } from './word-search-tap';

const SIZE = 6;
const at = (row: number, col: number): number => row * SIZE + col;

describe('word-search tap', () => {
  it('the first tap marks a letter', () => {
    expect(wordSearchTap(null, at(2, 2), SIZE)).toBe('mark');
  });

  it('a tap on the marked letter lets it go, with no try spent', () => {
    expect(wordSearchTap(at(2, 2), at(2, 2), SIZE)).toBe('unmark');
  });

  it('a tap off the marked letter’s row and column moves the mark', () => {
    expect(wordSearchTap(at(2, 2), at(3, 3), SIZE)).toBe('mark');
    expect(wordSearchTap(at(0, 5), at(1, 0), SIZE)).toBe('mark');
  });

  it('a line of 2 letters is never a word: it moves the mark instead of spending a try', () => {
    for (const next of [at(2, 1), at(2, 3), at(1, 2), at(3, 2)]) {
      expect(wordSearchTap(at(2, 2), next, SIZE), String(next)).toBe('mark');
    }
  });

  it('a line of 3 or more letters, either way across or down, is checked', () => {
    for (const next of [at(2, 0), at(2, 4), at(2, 5), at(0, 2), at(4, 2), at(5, 2)]) {
      expect(wordSearchTap(at(2, 2), next, SIZE), String(next)).toBe('check');
    }
  });
});
