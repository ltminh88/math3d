import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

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
  clip: 'data:audio/mpeg;base64,AAAA',
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);
const forUnit = (unit: number) => ({
  unit,
  key: `look-wb.value.${unit}`,
  clipId: `look-wb-value-u${unit}`,
});

describe('isEnglishPack: value-check', () => {
  it('accepts the nine scheduled units and either mp3 data spelling', () => {
    for (const unit of [1, 2, 3, 5, 6, 7, 9, 10, 11]) accepts(forUnit(unit));
    accepts({ clip: 'data:audio/mp3;base64,AAAA' });
  });

  it('rejects every other unit, even with a matching key and clip id', () => {
    for (const unit of [0, 4, 8, 12, 13]) rejects(forUnit(unit));
    rejects({ unit: 1.5 });
    rejects({ unit: '1' });
  });

  it('rejects a key or clip id that does not name the unit', () => {
    rejects({ key: 'look-wb.value.2' });
    rejects({ key: 'look-wb.value.u1' });
    rejects({ clipId: 'look-wb-value-u2' });
    rejects({ clipId: 'value-u1' });
    rejects({ key: undefined });
    rejects({ clipId: undefined });
  });

  it('rejects empty text and any clip that is not base64 audio data', () => {
    rejects({ sentence: '' });
    rejects({ sentence: '   ' });
    rejects({ gloss: '' });
    rejects({ gloss: '  ' });
    rejects({ clip: '' });
    rejects({ clip: 'https://example.com/clip.mp3' });
    rejects({ clip: '/english-audio/clip.mp3' });
    rejects({ clip: 'data:image/png;base64,AAAA' });
    rejects({ clip: 'data:audio/wav;base64,AAAA' });
    rejects({ clip: 'data:audio/mpeg;base64,' });
    rejects({ clip: 'data:audio/mpeg;base64,not base64!' });
  });

  it('rejects the wrong skill, own content, carried scenes and every other book', () => {
    rejects({ skillId: 'en-lwb-case-pair' });
    rejects({ source: 'own' });
    rejects({ scenes: ['u1-a-1', 'u1-b-1', 'u1-b-2'] });
    rejects({ answer: 0 });
    // The extra book shares the workbook skill ids, so the book itself must gate this kind.
    for (const book of ['cec', 'look', 'look-ex']) {
      expect(isEnglishPack(wb(ITEM, book)), book).toBe(false);
    }
  });
  it('caps each clip at 100 KB of audio so the pack cannot bloat', () => {
    const clipOf = (bytes: number) =>
      `data:audio/mpeg;base64,${Buffer.alloc(bytes).toString('base64')}`;
    accepts({ clip: clipOf(100 * 1024) });
    rejects({ clip: clipOf(100 * 1024 + 1) });
  });
});
