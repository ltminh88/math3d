import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'number-pictures',
  skillId: 'en-lwb-picture-order',
  source: 'pack',
  lines: ['We go fishing.', 'We catch a big fish.', 'We eat the fish for lunch.'],
  pictures: ['🍱', 'img:fishing', '🐟'],
  order: [1, 2, 0],
};

const wb = (item: object) => ({ version: 1, book: 'look-wb', items: [item] });

describe('isEnglishPack: number-pictures', () => {
  it('accepts 3–4 different pictures, 1–4 lines and a full order', () => {
    expect(isEnglishPack(wb(ITEM))).toBe(true);
    expect(isEnglishPack(wb({ ...ITEM, lines: ['First we go fishing, then we eat.'] }))).toBe(true);
    expect(
      isEnglishPack(wb({ ...ITEM, pictures: ['a', 'b', 'c', 'd'], order: [3, 0, 2, 1] })),
    ).toBe(true);
  });

  it('rejects fewer than 3 or more than 4 pictures, an empty one or two the same', () => {
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['a', 'b'], order: [1, 0] }))).toBe(false);
    const five = { pictures: ['a', 'b', 'c', 'd', 'e'], order: [0, 1, 2, 3, 4] };
    expect(isEnglishPack(wb({ ...ITEM, ...five }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['🍱', '', '🐟'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, pictures: ['🍱', '🐟', '🐟'] }))).toBe(false);
  });

  it('rejects no lines, more than 4, or an empty line', () => {
    expect(isEnglishPack(wb({ ...ITEM, lines: [] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, lines: ['a.', 'b.', 'c.', 'd.', 'e.'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, lines: ['We go fishing.', ''] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, lines: 'We go fishing.' }))).toBe(false);
  });

  it('rejects an order that is not each picture exactly once', () => {
    expect(isEnglishPack(wb({ ...ITEM, order: [0, 1] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, order: [0, 0, 1] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, order: [0, 1, 3] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, order: [0, 1, 1.5] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, order: ['1', '2', '0'] }))).toBe(false);
  });

  it('rejects a board whose pictures are already shown in story order', () => {
    expect(isEnglishPack(wb({ ...ITEM, order: [0, 1, 2] }))).toBe(false);
    const four = { pictures: ['a', 'b', 'c', 'd'] };
    expect(isEnglishPack(wb({ ...ITEM, ...four, order: [0, 1, 2, 3] }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, ...four, order: [0, 1, 3, 2] }))).toBe(true);
  });

  it('the workbook skill belongs to the look-wb book only', () => {
    expect(isEnglishPack({ ...wb(ITEM), book: 'look' })).toBe(false);
  });
});
