import { describe, expect, it } from 'vitest';
import type { SentenceBuilderItem, WordSearchItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';

const search: WordSearchItem = {
  kind: 'word-search',
  skillId: 'en-lwb-word-search',
  source: 'own',
  rows: ['penxqz', 'qzxqkx', 'xqzxiz', 'zxqztq', 'qzxqex', 'xqzxqz'],
  words: [
    { word: 'pen', picture: '🖊️', row: 0, col: 0, across: true },
    { word: 'kite', picture: '🪁', row: 1, col: 4, across: false },
  ],
  showWords: true,
};

const builder: SentenceBuilderItem = {
  kind: 'sentence-builder',
  skillId: 'en-lwb-sentence-builder',
  source: 'own',
  cards: ['I', 'have', 'a', 'pen'],
  picture: '🖊️',
  showPicture: true,
};

describe('word-search answer check', () => {
  it('a tap on the first and the last letter of a word finds it, in either order', () => {
    expect(checkAnswer(search, { kind: 'word-search', from: 0, to: 2 }).correct).toBe(true);
    expect(checkAnswer(search, { kind: 'word-search', from: 2, to: 0 }).correct).toBe(true);
    expect(checkAnswer(search, { kind: 'word-search', from: 10, to: 28 }).correct).toBe(true);
  });

  it('any other line is wrong and reports where it started', () => {
    expect(checkAnswer(search, { kind: 'word-search', from: 0, to: 1 })).toEqual({
      correct: false,
      wrongPickIndex: 0,
    });
    expect(checkAnswer(search, { kind: 'word-search', from: 6, to: 11 })).toEqual({
      correct: false,
      wrongPickIndex: 6,
    });
    expect(checkAnswer(search, { kind: 'word-search', from: 10, to: 22 }).correct).toBe(false);
  });

  it('the expected answer lists every word by its first and last cell', () => {
    expect(expectedOf(search)).toEqual({
      kind: 'word-search',
      words: [
        { from: 0, to: 2 },
        { from: 10, to: 28 },
      ],
    });
  });
});

describe('sentence-builder answer check', () => {
  it('only the one sentence order is right', () => {
    expect(
      checkAnswer(builder, { kind: 'sentence-builder', cards: ['I', 'have', 'a', 'pen'] }),
    ).toEqual({ correct: true, wrongPickIndex: null });
  });

  it('another order is wrong at its first misplaced card', () => {
    expect(
      checkAnswer(builder, { kind: 'sentence-builder', cards: ['I', 'a', 'have', 'pen'] }),
    ).toEqual({ correct: false, wrongPickIndex: 1 });
    expect(
      checkAnswer(builder, { kind: 'sentence-builder', cards: ['I', 'have', 'a'] }).correct,
    ).toBe(false);
  });

  it('the expected answer is the cards in order', () => {
    expect(expectedOf(builder)).toEqual({ kind: 'sentence-builder', cards: builder.cards });
  });
});
