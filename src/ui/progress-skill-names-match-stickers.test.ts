// The parent page names the choose-the-result skills the way the sticker book
// does: the child picks the right result, nobody hunts for a mistake.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { skillTitle } from './progress-view-strings';
import { stickerName } from './sticker-book-strings';

afterEach(() => setLanguage('vi'));

const IDS = ['add-sub-bug-choice', 'add-sub-10000-bug-choice', 'add-sub-100000-bug-choice'];

describe('progress titles for the choose-the-result skills', () => {
  it('match the sticker names in Vietnamese', () => {
    for (const id of IDS) expect(skillTitle(id)).toBe(stickerName(`sk:${id}`));
  });

  it('match the sticker names in English', () => {
    setLanguage('en');
    for (const id of IDS) expect(skillTitle(id)).toBe(stickerName(`sk:${id}`));
  });
});
