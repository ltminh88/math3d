// The parent's progress dialog holds both subjects: the maths rows as they were and a
// Vietnamese part under them, block by block, in both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { grade1MathsProgressHtml } from './grade1-maths-progress';

afterEach(() => setLanguage('vi'));

describe('grade1MathsProgressHtml with Vietnamese rows', () => {
  it('shows a Vietnamese part even before any Vietnamese is played', () => {
    const html = grade1MathsProgressHtml([], []);
    expect(html).toContain('Bé chưa chơi chặng Toán nào.');
    expect(html).toContain('Tiếng Việt');
    expect(html).toContain('Bé chưa chơi chặng Tiếng Việt nào.');
    setLanguage('en');
    const en = grade1MathsProgressHtml([], []);
    expect(en).toContain('No maths stages played yet.');
    expect(en).toContain('Vietnamese');
    expect(en).toContain('No Vietnamese stages played yet.');
  });

  it('names the Vietnamese block and counts stages and last questions', () => {
    const maths = [{ block: 1, passed: 3, stages: 6, recent: { tried: 10, correct: 8 } }];
    const viet = [{ block: 1, passed: 2, stages: 4, recent: { tried: 10, correct: 7 } }];
    const vi = grade1MathsProgressHtml(maths, viet);
    expect(vi).toContain('Số đến 10');
    expect(vi).toContain('Đã qua 3/6 chặng');
    expect(vi).toContain('Tiếng Việt');
    expect(vi).toContain('Âm đầu và dấu');
    expect(vi).toContain('Đã qua 2/4 chặng');
    expect(vi).toContain('10 câu gần nhất: đúng ngay lần đầu 7 câu');
    setLanguage('en');
    const en = grade1MathsProgressHtml(maths, viet);
    expect(en).toContain('Numbers to 10');
    expect(en).toContain('Vietnamese');
    expect(en).toContain('Sounds and tones');
    expect(en).toContain('2 of 4 stages passed');
    expect(en).toContain('Last 10 questions: 7 right first time');
  });
});
