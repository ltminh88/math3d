// M8: the "bốn bạn, bốn kết quả" shape of the remainder divisions is a choice of
// "q (dư r)" labels. A picked result whose remainder is not smaller than the
// divisor gets the remainder-too-big line with its own numbers; a dropped zero
// gets the zero line; any other pick gets the fallback with the item's a and b.
import { describe, expect, test } from 'vitest';
import type { Misconception, ReasoningStep } from '../reasoning/reasoning-types';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';

const opt = (
  id: string,
  q: number,
  r: number,
  correct: boolean,
  misconception?: Misconception,
) => ({
  id,
  label: { key: 'quotRemLabel', params: { q, r } },
  correct,
  ...(misconception ? { misconception } : {}),
});

const step: ReasoningStep = {
  kind: 'choice',
  prompt: { key: 'askRightResult' },
  options: [
    opt('o0', 201, 2, true),
    opt('o1', 200, 6, false, 'remainder-too-big'),
    opt('o2', 21, 2, false, 'dropped-zero'),
    opt('o3', 202, 2, false, 'near-miss'),
  ],
};

const item: PracticeItem = {
  skillId: 'div-3d-1d-remainder',
  tier: 3,
  story: { key: 'divRemPick', params: { a: 806, b: 4 } },
  steps: [step],
  work: [],
};

const explain = (answer: string) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: 0,
    answer,
    missNumber: 1,
  });

describe('explainWrongAnswer — M8 remainder pick', () => {
  test('a remainder not smaller than the divisor names that remainder and the divisor', () => {
    expect(explain('o1')).toEqual({ key: 'remRemainderTooBig', params: { w: 6, b: 4 } });
  });

  test('a dropped zero in the quotient gets the zero line', () => {
    expect(explain('o2')).toEqual({ key: 'remQuotientZero' });
  });

  test('any other wrong pick gets the fallback with the item numbers', () => {
    expect(explain('o3')).toEqual({ key: 'remFallback', params: { a: 806, b: 4 } });
  });

  test('the right pick is never explained', () => {
    expect(explain('o0')).toBeNull();
  });
});
