// Progress view strings: every focus skill has a parent-facing title and every bug
// the focus generators can label has a plain-language label, in both languages.
// A missing title must never leak a raw skill id into the parent view.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { FOCUS_SKILL_IDS } from '../learning/focus-skills';
import { bugLabel, PROGRESS_BUG_IDS, skillTitle } from './progress-view-strings';

afterEach(() => setLanguage('vi'));

describe('progress view strings', () => {
  it('has a Vietnamese title for every focus skill', () => {
    for (const id of FOCUS_SKILL_IDS) {
      const title = skillTitle(id);
      expect(title).not.toBe(id);
      expect(title.length).toBeGreaterThan(0);
    }
  });

  it('has a Vietnamese label for every bug the focus skills can show', () => {
    for (const bug of PROGRESS_BUG_IDS) {
      const label = bugLabel(bug);
      expect(label).not.toBe(bug);
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it('falls back to the generic label for a bug with no dedicated label', () => {
    expect(bugLabel('wrong-face')).toBe('Lỗi hay gặp');
  });

  it('reads titles and bug labels in English', () => {
    setLanguage('en');
    expect(skillTitle('add-sub-1000')).toBe('Addition and subtraction within 1000');
    expect(skillTitle('meas-len-convert')).toBe('Converting adjacent length units');
    expect(bugLabel('forgot-carry')).toContain('carry');
    expect(bugLabel('wrong-face')).toBe('A common mistake');
  });
});
