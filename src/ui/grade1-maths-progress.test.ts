// The parent's grade-1 maths rows in words, both languages: block name, stages passed, and
// the last questions right first time — with the true count when there are fewer than ten.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { grade1MathsProgressHtml } from './grade1-maths-progress';

afterEach(() => setLanguage('vi'));

describe('grade1MathsProgressHtml', () => {
  it('says the child has played no maths stage yet, in both languages', () => {
    expect(grade1MathsProgressHtml([])).toContain('Bé chưa chơi chặng Toán nào.');
    setLanguage('en');
    expect(grade1MathsProgressHtml([])).toContain('No maths stages played yet.');
  });

  it('names the block and counts stages and last questions, in both languages', () => {
    const rows = [{ block: 1, passed: 3, stages: 6, recent: { tried: 10, correct: 8 } }];
    const vi = grade1MathsProgressHtml(rows);
    expect(vi).toContain('Số đến 10');
    expect(vi).toContain('Đã qua 3/6 chặng');
    expect(vi).toContain('10 câu gần nhất: đúng ngay lần đầu 8 câu');
    setLanguage('en');
    const en = grade1MathsProgressHtml(rows);
    expect(en).toContain('Numbers to 10');
    expect(en).toContain('3 of 6 stages passed');
    expect(en).toContain('Last 10 questions: 8 right first time');
  });

  it('gives the true count under ten and no recent line without one', () => {
    const few = grade1MathsProgressHtml([
      { block: 2, passed: 0, stages: 6, recent: { tried: 7, correct: 5 } },
    ]);
    expect(few).toContain('7 câu gần nhất: đúng ngay lần đầu 5 câu');
    const bare = grade1MathsProgressHtml([{ block: 2, passed: 1, stages: 6 }]);
    expect(bare).toContain('Đã qua 1/6 chặng');
    expect(bare).not.toContain('câu gần nhất');
  });
});
