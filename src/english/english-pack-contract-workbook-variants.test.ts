import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const wb = (item: object) => ({ version: 1, book: 'look-wb', items: [item] });

const SPELL = {
  kind: 'order-words',
  skillId: 'en-lwb-spell',
  source: 'pack',
  words: ['b', 'a', 'l', 'l'],
  picture: 'img:ball',
};

const SENTENCES = {
  kind: 'match-pairs',
  skillId: 'en-lwb-sentence-match',
  source: 'pack',
  pairs: [
    { word: 'I kick the ball.', picture: '⚽' },
    { word: 'My doll is red.', picture: '🪆' },
    { word: 'My kite is in the sky.', picture: '🪁' },
  ],
};

const FILL = {
  kind: 'fill-pattern',
  skillId: 'en-look-u2-pattern',
  source: 'pack',
  sentence: ['This', 'is', 'my', 'kite'],
  blankIndex: 3,
  options: ['kite', 'ball', 'doll'],
  picture: '🪁',
};

const PLAIN_FILL = { ...FILL, options: ['kite', 'ball'], picture: undefined };

describe('isEnglishPack: workbook spelling', () => {
  it('accepts 3–5 lower-case letter tiles with a picture, and one extra letter', () => {
    expect(isEnglishPack(wb(SPELL))).toBe(true);
    expect(isEnglishPack(wb({ ...SPELL, words: ['c', 'a', 't'], extraTiles: ['p'] }))).toBe(true);
  });

  it('rejects a missing picture, a capital, a 2- or 6-letter word, or a multi-letter tile', () => {
    expect(isEnglishPack(wb({ ...SPELL, picture: undefined }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, picture: '' }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, words: ['B', 'a', 'l', 'l'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, words: ['g', 'o'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, words: ['p', 'e', 'n', 'c', 'i', 'l'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, words: ['ba', 'll', 'x'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, extraTiles: ['xy'] }))).toBe(false);
  });

  it('rejects an extra tile that is already a letter of the word', () => {
    expect(isEnglishPack(wb({ ...SPELL, extraTiles: ['a'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, extraTiles: ['l'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...SPELL, extraTiles: ['t'] }))).toBe(true);
  });

  it('a sentence order item may carry neither a picture nor extra tiles', () => {
    const sentence = { ...SPELL, skillId: 'en-look-u2-pattern', words: ['This', 'is', 'my'] };
    expect(isEnglishPack(wb({ ...sentence, picture: undefined }))).toBe(true);
    expect(isEnglishPack(wb(sentence))).toBe(false);
    expect(isEnglishPack(wb({ ...sentence, picture: undefined, extraTiles: ['x'] }))).toBe(false);
  });
});

describe('isEnglishPack: workbook sentence match', () => {
  it('accepts 3 sentence pairs of at most 6 words with different pictures', () => {
    expect(isEnglishPack(wb(SENTENCES))).toBe(true);
  });

  it('rejects 2 or 4 pairs, a 7-word sentence or two pairs with one picture', () => {
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: SENTENCES.pairs.slice(0, 2) }))).toBe(false);
    const four = [...SENTENCES.pairs, { word: 'I play the drum.', picture: '🥁' }];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: four }))).toBe(false);
    const [, doll, kite] = SENTENCES.pairs;
    const long = [{ word: 'I see a big red ball today.', picture: '⚽' }, doll, kite];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: long }))).toBe(false);
    const same = [...SENTENCES.pairs.slice(0, 2), { word: 'I have a ball.', picture: '⚽' }];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: same }))).toBe(false);
  });
});

describe('isEnglishPack: picture fill', () => {
  it('accepts a prompt picture with at least 3 word options, or a plain fill without one', () => {
    expect(isEnglishPack(wb(FILL))).toBe(true);
    expect(isEnglishPack(wb({ ...FILL, picture: 'img:kite' }))).toBe(true);
    expect(isEnglishPack(wb(PLAIN_FILL))).toBe(true);
  });

  it('rejects an empty or non-string prompt picture, or fewer than 3 options', () => {
    expect(isEnglishPack(wb({ ...FILL, picture: '' }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, picture: 7 }))).toBe(false);
    expect(isEnglishPack(wb({ ...PLAIN_FILL, picture: '🪁' }))).toBe(false);
  });
});
