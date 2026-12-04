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
    { word: 'I have a pink doll.', picture: '🪆' },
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
  optionPictures: ['🪁', '⚽', 'img:doll'],
  picture: '🪁',
};

const PLAIN_FILL = { ...FILL, optionPictures: undefined, picture: undefined };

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

  it('a sentence order item may carry neither a picture nor extra tiles', () => {
    const sentence = { ...SPELL, skillId: 'en-look-u2-pattern', words: ['This', 'is', 'my'] };
    expect(isEnglishPack(wb({ ...sentence, picture: undefined }))).toBe(true);
    expect(isEnglishPack(wb(sentence))).toBe(false);
    expect(isEnglishPack(wb({ ...sentence, picture: undefined, extraTiles: ['x'] }))).toBe(false);
  });
});

describe('isEnglishPack: workbook sentence match', () => {
  it('accepts 2–3 sentence pairs of at most 6 words with different pictures', () => {
    expect(isEnglishPack(wb(SENTENCES))).toBe(true);
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: SENTENCES.pairs.slice(0, 2) }))).toBe(true);
  });

  it('rejects 4 pairs, a 7-word sentence or two pairs with one picture', () => {
    const four = [...SENTENCES.pairs, { word: 'I play the drum.', picture: '🥁' }];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: four }))).toBe(false);
    const long = [{ word: 'I see a big red ball today.', picture: '⚽' }, SENTENCES.pairs[1]];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: long }))).toBe(false);
    const same = [SENTENCES.pairs[0], { word: 'I have a ball.', picture: '⚽' }];
    expect(isEnglishPack(wb({ ...SENTENCES, pairs: same }))).toBe(false);
  });
});

describe('isEnglishPack: fill-pattern option pictures', () => {
  it('accepts one non-empty picture per option with a prompt picture, or neither', () => {
    expect(isEnglishPack(wb(FILL))).toBe(true);
    expect(isEnglishPack(wb({ ...FILL, picture: 'img:kite' }))).toBe(true);
    expect(isEnglishPack(wb(PLAIN_FILL))).toBe(true);
  });

  it('a picture fill needs its prompt picture; a plain fill may not have one', () => {
    expect(isEnglishPack(wb({ ...FILL, picture: undefined }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, picture: '' }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, picture: 7 }))).toBe(false);
    expect(isEnglishPack(wb({ ...PLAIN_FILL, picture: '🪁' }))).toBe(false);
  });

  it('rejects a picture list of another length, an empty picture or a non-list', () => {
    expect(isEnglishPack(wb({ ...FILL, optionPictures: ['🪁', '⚽'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, optionPictures: ['🪁', '⚽', 'x', 'y'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, optionPictures: ['🪁', '', '🪆'] }))).toBe(false);
    expect(isEnglishPack(wb({ ...FILL, optionPictures: '🪁' }))).toBe(false);
  });
});
