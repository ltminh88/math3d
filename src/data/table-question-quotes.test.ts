import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { ref } from '../reasoning/reasoning-distractors';
import { renderDataPrompt } from './data-strings';

afterEach(() => setLanguage('vi'));

describe('table questions name the row and column', () => {
  it('quotes the header, and the row when there is one, vi and en', () => {
    setLanguage('vi');
    expect(renderDataPrompt(ref('askTableCell', { header: 'i:dog' }))).toBe(
      'Cột “con chó” có số nào?',
    );
    expect(renderDataPrompt(ref('askTableCellRow', { row: 'l:week_this', header: 'i:dog' }))).toBe(
      'Hàng “Tuần này”, cột “con chó” có số nào?',
    );
    expect(renderDataPrompt(ref('askColSum', { header: 'i:dog' }))).toBe(
      'Cộng cả cột “con chó” được bao nhiêu?',
    );
    setLanguage('en');
    expect(renderDataPrompt(ref('askTableCell', { header: 'i:dog' }))).toBe(
      'What number is in the “dogs” column?',
    );
    expect(renderDataPrompt(ref('askTableCellRow', { row: 'l:week_this', header: 'i:dog' }))).toBe(
      'In the “This week” row, what number is in the “dogs” column?',
    );
    expect(renderDataPrompt(ref('askColSum', { header: 'i:dog' }))).toBe(
      'What is the total of the “dogs” column?',
    );
  });
});
