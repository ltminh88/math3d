import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'word-search',
  skillId: 'en-lwb-word-search',
  source: 'pack',
  rows: ['penqzj', 'vjwxkz', 'jqzwiv', 'xvkjtz', 'kwqzej', 'drumwx'],
  words: [
    { word: 'pen', picture: '🖊️', row: 0, col: 0, across: true },
    { word: 'kite', picture: 'img:kite', row: 1, col: 4, across: false },
    { word: 'drum', picture: '🥁', row: 5, col: 0, across: true },
  ],
  showWords: true,
};

const wb = (item: object) => ({ version: 1, book: 'look-wb', items: [item] });
const withWord = (index: number, patch: object) => ({
  ...ITEM,
  words: ITEM.words.map((w, i) => (i === index ? { ...w, ...patch } : w)),
});

describe('isEnglishPack: word-search', () => {
  it('accepts a square grid of lower-case letters with 3–5 words that sit where they say', () => {
    expect(isEnglishPack(wb(ITEM))).toBe(true);
    expect(isEnglishPack(wb({ ...ITEM, showWords: false }))).toBe(true);
  });

  it('rejects a grid that is not square, too small or too big, or not lower-case letters', () => {
    expect(isEnglishPack(wb({ ...ITEM, rows: ITEM.rows.slice(0, 5) }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, rows: ['penx', 'qzxq', 'xqzx', 'drum'] }))).toBe(false);
    const eight = [...ITEM.rows, 'abcdef', 'abcdef'].map((r) => `${r}ab`);
    expect(isEnglishPack(wb({ ...ITEM, rows: eight }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, rows: ['PENXQZ', ...ITEM.rows.slice(1)] }))).toBe(false);
  });

  it('rejects a word whose letters are not in the grid where it says', () => {
    expect(isEnglishPack(wb(withWord(0, { col: 1 })))).toBe(false);
    expect(isEnglishPack(wb(withWord(1, { across: true })))).toBe(false);
    expect(isEnglishPack(wb(withWord(2, { row: 6 })))).toBe(false);
    expect(isEnglishPack(wb(withWord(0, { row: 0.5 })))).toBe(false);
  });

  it('rejects fewer than 3 or more than 5 words, two the same, or an empty picture', () => {
    expect(isEnglishPack(wb({ ...ITEM, words: ITEM.words.slice(0, 2) }))).toBe(false);
    const six = Array.from({ length: 6 }, () => ITEM.words[0]);
    expect(isEnglishPack(wb({ ...ITEM, words: six }))).toBe(false);
    expect(isEnglishPack(wb({ ...ITEM, words: [ITEM.words[0], ...ITEM.words] }))).toBe(false);
    expect(isEnglishPack(wb(withWord(0, { picture: '' })))).toBe(false);
  });

  it('rejects two words on the same cells, and a missing form flag', () => {
    const crossing = withWord(2, { word: 'kit', row: 1, col: 4, across: false });
    expect(isEnglishPack(wb(crossing))).toBe(false);
    const { showWords: _drop, ...noFlag } = ITEM;
    expect(isEnglishPack(wb(noFlag))).toBe(false);
  });

  it('rejects a grid that also shows a target, a known word or a blocked word elsewhere', () => {
    const rowsWith = (index: number, row: string) =>
      ITEM.rows.map((r, i) => (i === index ? row : r));
    const rejects = (rows: string[]) => expect(isEnglishPack(wb({ ...ITEM, rows }))).toBe(false);
    rejects(rowsWith(2, 'penwiv'));
    rejects(['penqzj', 'vpwxkz', 'jqewiv', 'xvkntz', 'kwqzej', 'drumwx']);
    rejects(rowsWith(2, 'tacwiv'));
    rejects(['penqzj', 'cjwxkz', 'jazwiv', 'xvtjtz', 'kwqzej', 'drumwx']);
    rejects(rowsWith(3, 'xnigtz'));
    rejects(['penqzj', 'vjwxkz', 'wqzwiv', 'xokjtz', 'kwgzej', 'drumwx']);
  });

  it('the workbook skill belongs to the look-wb book only', () => {
    expect(isEnglishPack({ ...wb(ITEM), book: 'look' })).toBe(false);
  });
});

describe('isEnglishPack: sentence-builder never comes from a pack', () => {
  it('rejects a well-formed sentence-builder item', () => {
    const item = {
      kind: 'sentence-builder',
      skillId: 'en-lwb-sentence-builder',
      source: 'pack',
      cards: ['I', 'have', 'a', 'pen'],
      picture: '🖊️',
      showPicture: true,
    };
    expect(isEnglishPack(wb(item))).toBe(false);
  });
});
