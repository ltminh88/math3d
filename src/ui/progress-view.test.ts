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
  tried: 10,
  correct: 3,
  basis: 'recent',
  ladder: 2,
  bugs: ['forgot-carry', 'near-miss'],
};

const strongRow: ProgressRow = {
  skillId: 'meas-len-convert',
  accuracy10: 0.9,
  tried: 10,
  correct: 9,
  basis: 'recent',
  ladder: 4,
  bugs: [],
};

/** A child who only tried 4 times: the score counts 4, not 10. */
const partialRow: ProgressRow = {
  skillId: 'add-sub-1000',
  accuracy10: 0.75,
  tried: 4,
  correct: 3,
  basis: 'recent',
  ladder: 2,
  bugs: [],
};

/** A lifetime row: 30 of 40 tries, shown as a percent, not a /10 guess. */
const lifetimeRow: ProgressRow = {
  skillId: 'meas-len-convert',
  accuracy10: 0.75,
  tried: 40,
  correct: 30,
  basis: 'lifetime',
  ladder: 3,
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

  it('counts a partial window as its own denominator, not /10', () => {
    const html = progressRowHtml(partialRow);
    expect(html).toContain('3/4 đúng');
    expect(html).not.toContain('8/10 đúng');
  });

  it('shows a lifetime row as a percent, not a /10 guess', () => {
    const html = progressRowHtml(lifetimeRow);
    expect(html).toContain('75% đúng');
    expect(html).not.toContain('/10 đúng');
  });

  it('renders the empty state when nothing was attempted', () => {
    const html = progressViewHtml([]);
    expect(html).toContain('Chưa có bài luyện nào trong nhóm này.');
    expect(html).toContain('Tab này theo dõi phép cộng, trừ và đo độ dài.');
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
    expect(progressRowHtml(partialRow)).toContain('3 of 4 correct');
    expect(progressRowHtml(lifetimeRow)).toContain('75% correct');
    expect(progressRowHtml(strongRow)).toContain('No repeated mistakes yet.');
    expect(progressViewHtml([])).toContain('No practice in this group yet.');
    expect(progressViewHtml([])).toContain('This tab tracks addition, subtraction and length.');
  });
});
