import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { TOPIC_SKILLS } from '../learning/sticker-topics';
import { stickerName, stickerNameInSentence } from './sticker-book-strings';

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

describe("a sticker's name in VLM's sentence", () => {
  it('stands in quotes when it asks something or holds a colon', () => {
    expect(stickerNameInSentence('sk:round-which-place')).toBe('“Làm tròn đến hàng nào?”');
    expect(stickerNameInSentence('sk:add-sub-true-false')).toBe('“Đúng hay sai: cộng, trừ”');
  });

  it('stands as it is otherwise', () => {
    expect(stickerNameInSentence('sk:add-sub-1000')).toBe(stickerName('sk:add-sub-1000'));
    expect(stickerNameInSentence('table:3')).toBe('Bảng nhân 3');
  });
});
