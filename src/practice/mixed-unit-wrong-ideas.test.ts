// A wrong answer to "35 mm = ? cm ? mm" that swaps the two parts, or reads the ones as tens,
// is told what went wrong in its own words, and never the answer.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

describe('mixed-unit wrong ideas explain themselves', () => {
  it('each new bug gets its own sentence, without the answer', () => {
    const cases = [
      {
        bug: 'mixed-swap-parts',
        key: 'lenMixedSwapParts',
        wrong: { a: 5, ua: 'cm', b: 3, ub: 'mm' },
        right: { a: 3, ua: 'cm', b: 5, ub: 'mm' },
        answer: '3 cm 5 mm',
        vi: 'Bạn viết ngược hai phần rồi. Cứ 10 đơn vị nhỏ thì được 1 đơn vị lớn, bạn đếm xem có mấy chục trước nhé.',
        en: 'You swapped the two parts. 10 small units make 1 big unit: count the tens first.',
      },
      {
        bug: 'mixed-place-value',
        key: 'lenMixedPlaceValue',
        wrong: { a: 1, ua: 'm', b: 70, ub: 'cm' },
        right: { a: 1, ua: 'm', b: 7, ub: 'cm' },
        answer: '1 m 7 cm',
        vi: 'Phần lớn đúng rồi. Bạn đọc lại phần còn lẻ: chữ số cuối là số đơn vị, không phải số chục nhé.',
        en: 'The big part is right. Read the rest again: the last digit is ones, not tens.',
      },
    ] as const;
    for (const c of cases) {
      const out = explainWrongAnswer({
        skillId: 'meas-len-mixed',
        tier: 2,
        item: {
          skillId: 'meas-len-mixed',
          tier: 2,
          story: { key: 'lenMixedFromSingle', params: { n: 35, from: 'mm', to: 'cm', to2: 'mm' } },
          steps: [
            {
              kind: 'choice',
              prompt: { key: 'lenPickMixed' },
              options: [
                {
                  id: 'w',
                  label: { key: 'lenMixed', params: c.wrong },
                  correct: false,
                  misconception: c.bug,
                },
                { id: 'r', label: { key: 'lenMixed', params: c.right }, correct: true },
              ],
            },
          ],
          work: [],
        } as PracticeItem,
        stepIndex: 0,
        answer: 'w',
        missNumber: 1,
      });
      expect(out).toEqual({ key: c.key });
      setLanguage('vi');
      expect(twa(c.key)).toBe(c.vi);
      expect(twa(c.key)).not.toContain(c.answer);
      setLanguage('en');
      expect(twa(c.key)).toBe(c.en);
      expect(twa(c.key)).not.toContain(c.answer);
    }
    setLanguage('vi');
  });
});
