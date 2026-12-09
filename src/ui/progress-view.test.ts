// Progress view rendering (parent "Tiến bộ" tab): pure HTML from progress rows.
// The tab itself lives in the sticker book (sticker-book.ts); this module only
// renders the rows, so it stays testable without a DOM.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { ProgressRow } from '../learning/progress-view-model';
import { progressRowHtml, progressViewHtml } from './progress-view';

afterEach(() => setLanguage('vi'));

const weakRow: ProgressRow = {
  skillId: 'add-sub-1000',
  accuracy10: 0.3,
  ladder: 2,
  bugs: ['forgot-carry', 'near-miss'],
};

const strongRow: ProgressRow = {
  skillId: 'meas-len-convert',
  accuracy10: 0.9,
  ladder: 4,
  bugs: [],
};

describe('progressViewHtml', () => {
  it('renders a row with its title, accuracy, ladder and bug labels', () => {
    const html = progressRowHtml(weakRow);
    expect(html).toContain('Cộng trừ trong 1000');
    expect(html).toContain('3/10 đúng');
    expect(html).toContain('Bậc 2/5');
    expect(html).toContain('Quên nhớ sang hàng chục');
    expect(html).toContain('Đáp án gần đúng, lệch một chút');
    expect(html).toContain('data-skill="add-sub-1000"');
  });

  it('renders the no-bugs line when a row has no labelled bug', () => {
    expect(progressRowHtml(strongRow)).toContain('Chưa thấy lỗi lặp lại.');
  });

  it('renders the empty state when nothing was attempted', () => {
    const html = progressViewHtml([]);
    expect(html).toContain('Chưa có bài luyện nào trong nhóm này.');
  });

  it('keeps the weakest row first', () => {
    const html = progressViewHtml([weakRow, strongRow]);
    expect(html.indexOf('add-sub-1000')).toBeLessThan(html.indexOf('meas-len-convert'));
  });

  it('reads rows in English', () => {
    setLanguage('en');
    const html = progressRowHtml(weakRow);
    expect(html).toContain('Addition and subtraction within 1000');
    expect(html).toContain('3 of 10 correct');
    expect(html).toContain('Step 2 of 5');
    expect(html).toContain('Forgetting to carry to the next place');
    expect(progressRowHtml(strongRow)).toContain('No repeated mistakes yet.');
    expect(progressViewHtml([])).toContain('No practice in this group yet.');
  });
});
