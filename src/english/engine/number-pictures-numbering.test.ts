import { describe, expect, it } from 'vitest';
import {
  canCheckBoard,
  misplacedPictures,
  numberOfPicture,
  tapPicture,
} from './number-pictures-numbering';

describe('number-pictures numbering', () => {
  it('tapping an unnumbered picture gives it the next number', () => {
    let board: number[] = [];
    board = tapPicture(board, 2);
    board = tapPicture(board, 0);
    board = tapPicture(board, 1);
    expect(board).toEqual([2, 0, 1]);
    expect(numberOfPicture(board, 2)).toBe(1);
    expect(numberOfPicture(board, 0)).toBe(2);
    expect(numberOfPicture(board, 1)).toBe(3);
    expect(numberOfPicture(board, 3)).toBeNull();
  });

  it('tapping a numbered picture removes its number and every higher number moves down one', () => {
    const board = [3, 1, 0, 2];
    const after = tapPicture(board, 1);
    expect(after).toEqual([3, 0, 2]);
    expect(numberOfPicture(after, 1)).toBeNull();
    expect(numberOfPicture(after, 3)).toBe(1);
    expect(numberOfPicture(after, 0)).toBe(2);
    expect(numberOfPicture(after, 2)).toBe(3);
    expect(board).toEqual([3, 1, 0, 2]);
  });

  it('untapping the last number leaves the others as they are; untapping all empties the board', () => {
    expect(tapPicture([0, 1, 2], 2)).toEqual([0, 1]);
    expect(tapPicture(tapPicture([0], 0), 0)).toEqual([0]);
    expect(tapPicture([0], 0)).toEqual([]);
  });

  it('marks exactly the pictures whose number is wrong', () => {
    expect(misplacedPictures([2, 0, 1], [2, 0, 1])).toEqual([]);
    expect(misplacedPictures([2, 0, 1], [0, 2, 1])).toEqual([0, 2]);
    expect(misplacedPictures([0, 1, 2, 3], [1, 2, 3, 0])).toEqual([0, 1, 2, 3]);
    expect(misplacedPictures([0, 1, 2, 3], [0, 1, 3, 2])).toEqual([2, 3]);
  });

  it('a picture with no number on a short board counts as misplaced', () => {
    expect(misplacedPictures([0, 1, 2], [0, 1])).toEqual([2]);
  });

  it('can check only a full board that differs from the board last checked', () => {
    expect(canCheckBoard([], 3, null)).toBe(false);
    expect(canCheckBoard([0, 1], 3, null)).toBe(false);
    expect(canCheckBoard([0, 1, 2], 3, null)).toBe(true);
    expect(canCheckBoard([0, 1, 2], 3, [0, 1, 2])).toBe(false);
    expect(canCheckBoard([0, 2, 1], 3, [0, 1, 2])).toBe(true);
  });
});
