import { describe, expect, it } from 'vitest';
import type { ValueCheckItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'own',
  prompt: 'Who is kind?',
  value: 'kind',
  hint: 'Look for someone sharing.',
  options: [
    { word: 'ball', picture: 'data:image/svg+xml,a' },
    { word: 'kite', picture: 'data:image/svg+xml,b' },
    { word: 'doll', picture: 'data:image/svg+xml,c' },
  ],
  answer: 1,
};

describe('value-check answer check', () => {
  it('is right only for the scene that shows the value', () => {
    expect(checkAnswer(item, { kind: 'value-check', index: 1 })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(item, { kind: 'value-check', index: 0 })).toEqual({
      correct: false,
      wrongPickIndex: 0,
    });
    expect(checkAnswer(item, { kind: 'value-check', index: 2 })).toEqual({
      correct: false,
      wrongPickIndex: 2,
    });
  });

  it('exposes the scene a spec taps, and gentle wrong feedback', () => {
    expect(expectedOf(item)).toEqual({ kind: 'value-check', index: 1 });
    expect(englishWrongFeedback(item)).toBe('wrongValueCheck');
  });
});
