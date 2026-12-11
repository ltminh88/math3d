import { describe, expect, it } from 'vitest';
import type { ColorByTextItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: ColorByTextItem = {
  kind: 'color-by-text',
  skillId: 'en-lwb-color-by-text',
  source: 'own',
  sentence: 'The cat is orange.',
  colors: [
    { word: 'blue', picture: '🔵' },
    { word: 'orange', picture: '🟠' },
    { word: 'green', picture: '🟢' },
  ],
  objects: [
    { word: 'dog', picture: '🐶' },
    { word: 'rabbit', picture: '🐰' },
    { word: 'cat', picture: '🐱' },
  ],
  answerColor: 1,
  answerObject: 2,
};

describe('color-by-text answer check', () => {
  it('is right only when both the color and the object are right', () => {
    expect(checkAnswer(item, { kind: 'color-by-text', color: 1, object: 2 })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(item, { kind: 'color-by-text', color: 0, object: 2 }).correct).toBe(false);
    expect(checkAnswer(item, { kind: 'color-by-text', color: 1, object: 0 }).correct).toBe(false);
    expect(checkAnswer(item, { kind: 'color-by-text', color: 0, object: 0 }).correct).toBe(false);
  });

  it('records the wrong color first, else the wrong object after the palette', () => {
    expect(checkAnswer(item, { kind: 'color-by-text', color: 0, object: 2 }).wrongPickIndex).toBe(
      0,
    );
    expect(checkAnswer(item, { kind: 'color-by-text', color: 0, object: 0 }).wrongPickIndex).toBe(
      0,
    );
    expect(checkAnswer(item, { kind: 'color-by-text', color: 1, object: 0 }).wrongPickIndex).toBe(
      3,
    );
    expect(checkAnswer(item, { kind: 'color-by-text', color: 1, object: 1 }).wrongPickIndex).toBe(
      4,
    );
  });

  it('exposes the color and object a spec taps, and gentle wrong feedback', () => {
    expect(expectedOf(item)).toEqual({ kind: 'color-by-text', color: 1, object: 2 });
    expect(englishWrongFeedback(item)).toBe('wrongColorByText');
  });
});
