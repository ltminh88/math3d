import { describe, expect, it } from 'vitest';
import type { CasePairItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: CasePairItem = {
  kind: 'case-pair',
  skillId: 'en-lwb-case-pair',
  source: 'own',
  prompt: 'Which letter goes with A?',
  letter: 'a',
  keyWord: 'apple',
  choices: ['b', 'a', 'e', 'g'],
  answer: 1,
};

describe('case-pair answer check', () => {
  it('is right only for the matching small letter', () => {
    expect(checkAnswer(item, { kind: 'case-pair', index: 1 })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(item, { kind: 'case-pair', index: 0 })).toEqual({
      correct: false,
      wrongPickIndex: 0,
    });
  });

  it('exposes the letter a spec taps, and gentle wrong feedback', () => {
    expect(expectedOf(item)).toEqual({ kind: 'case-pair', index: 1 });
    expect(englishWrongFeedback(item)).toBe('wrongCasePair');
  });
});
