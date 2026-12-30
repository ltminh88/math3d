// Which words may stand in one question together, copied by hand from the review of the
// stage 1-4 table: a word that names the picture, or one plain thing or colour in it,
// never makes a wrong button for that picture — in either direction. And a word that lies
// whole inside another, syllable by syllable, never stands with it at all.
import { describe, expect, it } from 'vitest';
import { canStandBeside } from './viet-pick';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS } from './words';
import type { VietWord } from './words-types';

const ALL = [...STAGE1_WORDS, ...STAGE2_WORDS, ...STAGE3_WORDS, ...STAGE4_WORDS];
const byWord = new Map(ALL.map((entry) => [entry.word, entry]));
const word = (name: string): VietWord => {
  const entry = byWord.get(name);
  if (!entry) throw new Error(`no such word in the table: ${name}`);
  return entry;
};

/** Pairs copied by hand: the second names the first's picture, or a thing in it. */
const NAMES_THE_PICTURE: readonly (readonly [string, string])[] = [
  ['cà', 'quả'],
  ['cà chua', 'quả'],
  ['bé', 'trẻ'],
  ['bà', 'già'],
  ['mẹ', 'mợ'],
  ['ca sĩ', 'cô'],
  ['đũa', 'đỏ'],
  ['bố mẹ', 'ba'],
  ['bố mẹ', 'má'],
  ['mẹ bé', 'má'],
  ['mẹ bé', 'mợ'],
  ['mẹ bé', 'trẻ'],
];

describe('canStandBeside', () => {
  it('never lets a name of the picture stand as its wrong button, either way round', () => {
    for (const [target, other] of NAMES_THE_PICTURE) {
      expect(canStandBeside(word(target), word(other)), `${target} / ${other}`).toBe(false);
      expect(canStandBeside(word(other), word(target)), `${other} / ${target}`).toBe(false);
    }
  });

  it('never lets a word stand with a word it lies whole inside, syllable by syllable', () => {
    const plain = (name: string): VietWord => ({ word: name, phrase: name });
    for (const [inside, whole] of [
      ['ô', 'ô tô'],
      ['bàn', 'bàn chân'],
      ['bay', 'máy bay'],
      ['cà', 'cà chua'],
      ['chân', 'bàn chân'],
    ] as const) {
      expect(canStandBeside(plain(whole), plain(inside)), `${whole} / ${inside}`).toBe(false);
      expect(canStandBeside(plain(inside), plain(whole)), `${inside} / ${whole}`).toBe(false);
    }
    // Sharing letters is not lying inside: ba is no syllable of bàn, ca none of cá.
    expect(canStandBeside(plain('bàn'), plain('ba'))).toBe(true);
    expect(canStandBeside(plain('cá'), plain('ca'))).toBe(true);
  });
});
