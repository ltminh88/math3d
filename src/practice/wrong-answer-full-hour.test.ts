// A typed hour past twelve on a full-hours clock: the child has counted on past the 12, so the
// remark says the clock starts again from 1, instead of the plain "not yet".
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const item: PracticeItem = {
  skillId: 'g1-hours-on-the-clock',
  tier: 3,
  story: { key: 'inTwoHours' },
  steps: [{ kind: 'number', prompt: { key: '' }, answer: 1 }],
  work: [],
};

const explain = (answer: number, skillId = 'g1-hours-on-the-clock') =>
  explainWrongAnswer({ skillId, tier: 3, item, stepIndex: 0, answer, missNumber: 1 });

afterEach(() => setLanguage('vi'));

describe('an hour typed past twelve', () => {
  it('is told the clock counts again from 1 after 12', () => {
    for (const answer of [13, 14]) {
      const explanation = explain(answer);
      expect(explanation, String(answer)).not.toBeNull();
      if (!explanation) throw new Error('no explanation');
      expect(twa(explanation.key, explanation.params)).toBe('Sau 12 giờ, đồng hồ đếm lại từ 1.');
      setLanguage('en');
      expect(twa(explanation.key, explanation.params)).toBe(
        'After 12, the clock counts again from 1.',
      );
      setLanguage('vi');
    }
  });

  it('leaves other wrong hours and other skills to the plain sentence', () => {
    expect(explain(12)).toBeNull();
    expect(explain(2)).toBeNull();
    expect(explain(0)).toBeNull();
    expect(explain(13, 'add-sub-1000')).toBeNull();
  });
});
