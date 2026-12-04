import { describe, expect, it } from 'vitest';
import { tei } from '../../ui/english/english-strings';
import type { TrueFalseItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item = (answer: boolean): TrueFalseItem => ({
  kind: 'true-false',
  skillId: 'en-lwb-true-false',
  source: 'own',
  pictures: ['🪁'],
  sentence: answer ? "It's a kite." : "It's a ball.",
  answer,
});

describe('true-false answer check', () => {
  it('accepts the matching value and rejects the other, both ways round', () => {
    for (const answer of [true, false]) {
      expect(checkAnswer(item(answer), { kind: 'true-false', value: answer })).toEqual({
        correct: true,
        wrongPickIndex: null,
      });
      expect(checkAnswer(item(answer), { kind: 'true-false', value: !answer })).toEqual({
        correct: false,
        wrongPickIndex: answer ? 1 : 0,
      });
    }
  });

  it('a different kind of attempt is a mismatch', () => {
    expect(() => checkAnswer(item(true), { kind: 'read-and-answer', index: 0 })).toThrow(
      'kind mismatch',
    );
  });

  it('the test hook expects the item value', () => {
    expect(expectedOf(item(true))).toEqual({ kind: 'true-false', value: true });
    expect(expectedOf(item(false))).toEqual({ kind: 'true-false', value: false });
  });

  it('a wrong tap gets its own gentle line that never names the answer', () => {
    const key = englishWrongFeedback(item(true));
    expect(key).toBe('wrongTrueFalse');
    const line = tei(key);
    expect(line).not.toContain(key);
    expect(line).not.toMatch(/kite|ball/i);
    expect(line).not.toBe(tei('correct'));
  });
});
