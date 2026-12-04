import { describe, expect, it } from 'vitest';
import { tei } from '../../ui/english/english-strings';
import type { NumberPicturesItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: NumberPicturesItem = {
  kind: 'number-pictures',
  skillId: 'en-lwb-picture-order',
  source: 'own',
  lines: ['I put on my socks.', 'I put on my shoes.', 'I go to the park.'],
  pictures: ['🌳', '🧦', '👟'],
  order: [1, 2, 0],
};

describe('number-pictures answer check', () => {
  it('accepts exactly the story order', () => {
    expect(checkAnswer(item, { kind: 'number-pictures', order: [1, 2, 0] })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
  });

  it('rejects any other order and names the first wrong number', () => {
    expect(checkAnswer(item, { kind: 'number-pictures', order: [2, 1, 0] })).toEqual({
      correct: false,
      wrongPickIndex: 0,
    });
    expect(checkAnswer(item, { kind: 'number-pictures', order: [1, 0, 2] })).toEqual({
      correct: false,
      wrongPickIndex: 1,
    });
  });

  it('a board with a picture left unnumbered is wrong at that number', () => {
    expect(checkAnswer(item, { kind: 'number-pictures', order: [1, 2] })).toEqual({
      correct: false,
      wrongPickIndex: 2,
    });
  });

  it('a different kind of attempt is a mismatch', () => {
    expect(() => checkAnswer(item, { kind: 'true-false', value: true })).toThrow(/mismatch/);
  });

  it('expects the story order and gives its own gentle line', () => {
    expect(expectedOf(item)).toEqual({ kind: 'number-pictures', order: [1, 2, 0] });
    expect(tei(englishWrongFeedback(item))).toMatch(/số|thứ tự/);
  });
});
