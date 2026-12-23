import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

describe('wrong-answer wording', () => {
  it('the cars line gives no full-car or leftover count away', () => {
    setLanguage('vi');
    expect(twa('remCeilNeedRoundedDown', { q: 4, r: 2 })).toBe(
      'Còn bạn chưa có xe thì chưa đủ xe đâu. Đếm lại số xe cần nhé.',
    );
    setLanguage('en');
    expect(twa('remCeilNeedRoundedDown', { q: 4, r: 2 })).toBe(
      'If anyone is still waiting, there are not enough cars. Count again.',
    );
  });

  it('the carry line fits any column, not only the ones column', () => {
    setLanguage('vi');
    const vi = twa('digitStepWholeSum');
    expect(vi).toBe(
      'Ô này chỉ viết một chữ số: chữ số cuối của tổng cột, còn 1 nhớ sang trái nhé.',
    );
    expect(vi).not.toContain('hàng đơn vị');
    expect(vi.length).toBeLessThanOrEqual(79);
    setLanguage('en');
    const en = twa('digitStepWholeSum');
    expect(en).toBe('One digit only here: the last digit of the column total; carry 1 left.');
    expect(en).not.toContain('ones digit');
    expect(en.length).toBeLessThanOrEqual(79);
  });
});
