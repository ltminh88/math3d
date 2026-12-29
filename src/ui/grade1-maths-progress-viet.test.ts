// The parent's progress dialog holds both subjects once Vietnamese is open: the maths rows
// and a Vietnamese part under them, block by block, in both languages. While Vietnamese is
// still closed (no rows handed over) the dialog is main's, character for character: no
// Vietnamese part and no subject headings over the maths.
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

describe('grade1MathsProgressHtml while Vietnamese is still closed', () => {
  it('is the maths dialog of main, character for character, in both languages', () => {
    expect(grade1MathsProgressHtml([], null)).toBe(
      '<p class="g1-progress-empty">Bé chưa chơi chặng Toán nào.</p>',
    );
    const rows = [
      { block: 1, passed: 3, stages: 6, recent: { tried: 10, correct: 8 } },
      { block: 2, passed: 1, stages: 6 },
    ];
    expect(grade1MathsProgressHtml(rows, null)).toBe(
      '<div class="g1-progress-rows">' +
        '<article class="g1-progress-row" data-block="1">' +
        '<h3 class="g1-progress-row__title">Số đến 10</h3>' +
        '<p class="g1-progress-row__line">Đã qua 3/6 chặng</p>' +
        '<p class="g1-progress-row__line">10 câu gần nhất: đúng ngay lần đầu 8 câu</p></article>' +
        '<article class="g1-progress-row" data-block="2">' +
        '<h3 class="g1-progress-row__title">Cộng, trừ trong 10</h3>' +
        '<p class="g1-progress-row__line">Đã qua 1/6 chặng</p></article></div>',
    );
    setLanguage('en');
    expect(grade1MathsProgressHtml([], null)).toBe(
      '<p class="g1-progress-empty">No maths stages played yet.</p>',
    );
    expect(grade1MathsProgressHtml(rows, null)).not.toContain('Vietnamese');
    expect(grade1MathsProgressHtml(rows, null)).not.toContain('g1-progress-section');
  });
});
