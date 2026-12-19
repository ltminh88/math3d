import { describe, expect, it } from 'vitest';
import { collectPackStrings } from './pack-leak-scan';
import { packSentences } from './sentence-overlap';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const ITEM = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo=',
};

const PACK = {
  'look-wb': { version: 1, book: 'look-wb', stages: { '2': { items: [ITEM] } } },
} as const;

describe('collectPackStrings: value-check items', () => {
  it('collects the sentence, the gloss and the clip data, never the key or clip id', () => {
    const strings = collectPackStrings(PACK);
    expect(strings).toContain(ITEM.sentence);
    expect(strings).toContain(ITEM.gloss);
    expect(strings).toContain(ITEM.clip);
    // The bundle legitimately builds these identifiers, the way it builds picture keys.
    expect(strings).not.toContain(ITEM.key);
    expect(strings).not.toContain(ITEM.clipId);
  });

  it('still collects key and clipId on any other kind, at any depth', () => {
    const other = {
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '2': {
            items: [
              {
                kind: 'true-false',
                skillId: 'en-lwb-true-false',
                source: 'pack',
                key: 'a book sentence at the root of another kind',
                sentence: 'Zib wug tib placeholder.',
                nested: { key: 'a book sentence hiding in a key', clipId: 'another book sentence' },
              },
              {
                ...ITEM,
                nested: { key: 'a book sentence nested in a value-check item' },
              },
            ],
          },
        },
      },
    } as const;
    const strings = collectPackStrings(other);
    expect(strings).toContain('a book sentence at the root of another kind');
    expect(strings).toContain('a book sentence hiding in a key');
    expect(strings).toContain('another book sentence');
    // Only the value-check item's own root key/clipId are skipped; a nested key is not.
    expect(strings).toContain('a book sentence nested in a value-check item');
  });

  it('puts the sentence in the overlap check, so own content may never repeat it', () => {
    const sentences = packSentences(PACK['look-wb']);
    expect(sentences).toContain('zib wug tib placeholder');
  });
});
