import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { TOPIC_SKILLS } from '../learning/sticker-topics';
import { stickerName } from './sticker-book-strings';

afterEach(() => setLanguage('vi'));

describe('complete sticker names', () => {
  it.each(['vi', 'en'] as const)(
    'names every topic skill in %s without codes, duplicates, or long labels',
    (lang) => {
      setLanguage(lang);
      for (const [topic, ids] of Object.entries(TOPIC_SKILLS)) {
        const names = ids.map((id) => stickerName(`sk:${id}`));
        for (const [index, id] of ids.entries()) {
          const name = names[index] as string;
          expect(name, `${topic}/${id}`).not.toContain(id);
          expect(name, `${topic}/${id}`).not.toContain('sk:');
          expect([...name].length, `${topic}/${id}: ${name}`).toBeLessThanOrEqual(34);
        }
        expect(new Set(names).size, topic).toBe(names.length);
      }
    },
  );
});
