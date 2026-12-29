// The term-test card on top of the lesson picker: only there when the caller
// offers it, above the continue button, in both languages. Without it the
// picker is exactly as before.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { lessonPickerHtml } from './lesson-picker';

afterEach(() => setLanguage('vi'));

describe('lesson picker term-test card', () => {
  it('is absent unless offered', () => {
    expect(lessonPickerHtml({}, () => true)).not.toContain('lesson-term-test');
  });

  it('stands above the continue button with its rule line', () => {
    const html = lessonPickerHtml({}, () => true, true);
    expect(html).toContain('id="lesson-term-test"');
    expect(html).toContain('Thi thử cuối học kì 1');
    expect(html).toContain('10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý');
    expect(html.indexOf('lesson-term-test')).toBeLessThan(html.indexOf('lesson-continue'));
  });

  it('is a secondary button, so the child does not tap it for "Học tiếp"', () => {
    const html = lessonPickerHtml({}, () => true, true);
    expect(html).toContain('id="lesson-term-test" class="secondary wide lesson-term-test"');
    expect(html).toContain('id="lesson-continue" class="primary wide lesson-continue"');
  });

  it('speaks English too', () => {
    setLanguage('en');
    const html = lessonPickerHtml({}, () => true, true);
    expect(html).toContain('Term 1 practice test');
    expect(html).toContain('10 questions · 1 point for right first time · no hints');
  });
});
