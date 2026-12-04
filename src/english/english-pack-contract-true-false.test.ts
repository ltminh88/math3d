import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'true-false',
  skillId: 'en-lwb-true-false',
  source: 'pack',
  pictures: ['img:scene-1', '🪁'],
  sentence: 'There are two kites.',
  answer: true,
};

const wb = (item: object) => ({ version: 1, book: 'look-wb', items: [item] });

describe('isEnglishPack: true-false', () => {
  it('accepts a workbook item with 1–4 pictures and either answer', () => {
    expect(isEnglishPack(wb(ITEM))).toBe(true);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['⚽'], answer: false }))).toBe(true);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['a', 'b', 'c', 'd'] }))).toBe(true);
  });

  it('rejects no pictures, more than 4, or an empty picture', () => {
    expect(isEnglishPack(wb({ ...ITEM, pictures: [] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['a', 'b', 'c', 'd', 'e'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['⚽', ''] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, pictures: '⚽' }))).toBe(false);
  });

  it('rejects an empty sentence or an answer that is not a boolean', () => {
    expect(isEnglishPack(wb({ ...ITEM, sentence: '' }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, sentence: ['There', 'are'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, answer: 'true' }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, answer: undefined }))).toBe(false);
  });

  it('the workbook skill belongs to the look-wb book only', () => {
    expect(isEnglishPack({ ...wb(ITEM), book: 'look' })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [ITEM] })).toBe(false);
  });
});
