import { describe, expect, it } from 'vitest';
import type { EnglishItem, OrderWordsItem } from '../../english/english-types';
import { questionReward, traceTier } from '../../learning/scoring';
import { autoHelpAfterMisses, kindTraits, placedTilesForTier } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

const spell: OrderWordsItem = {
  kind: 'order-words',
  skillId: 'en-lwb-spell',
  source: 'own',
  words: ['b', 'a', 'l', 'l'],
  picture: '⚽',
};

const sentence: OrderWordsItem = {
  kind: 'order-words',
  skillId: 'en-look-u2-pattern',
  source: 'own',
  words: ['This', 'is', 'my', 'ball'],
};

describe('spelling widget text', () => {
  it('the speaker says the whole word, never letter by letter', () => {
    expect(speakTextFor(spell)).toBe('ball');
    expect(speakTextFor(sentence)).toBe('This is my ball');
  });

  it('the gloss names the spelled word', () => {
    expect(glossesFor(spell).map((g) => g.word)).toEqual(['ball']);
  });
});

describe('spelling miss rules', () => {
  it('two misses place the first letter for the child; other items get no auto help', () => {
    expect(autoHelpAfterMisses(spell)).toBe(2);
    expect(autoHelpAfterMisses(sentence)).toBeNull();
    const fill: EnglishItem = {
      kind: 'fill-pattern',
      skillId: 'en-look-u2-pattern',
      source: 'own',
      sentence: ['This', 'is', 'my', 'ball'],
      blankIndex: 3,
      options: ['ball', 'kite'],
    };
    expect(autoHelpAfterMisses(fill)).toBeNull();
  });

  const coins = (item: EnglishItem, misses: number, placed: number): number => {
    const traits = kindTraits(item.kind);
    const usedHint = placed > 0;
    const tier = traceTier({
      budgetMisses: misses,
      traceMisses: 0,
      isTrace: false,
      anyMissPaysNothing: traits.anyMissPaysNothing,
      placedTiles: placedTilesForTier(item, placed),
      usedHint,
      firstTry: misses === 0 && !usedHint,
    });
    return questionReward({ correct: true, ...tier, usedHint }).coins;
  };

  it('spelling: full coins only with no miss and no placed letter', () => {
    expect(kindTraits(spell.kind).revealAfterMisses).toBe(3);
    expect(coins(spell, 0, 0)).toBe(5);
    expect(coins(spell, 1, 0)).toBe(2);
    expect(coins(spell, 0, 1)).toBe(2);
    expect(coins(spell, 0, 2)).toBe(0);
    expect(coins(spell, 0, 3)).toBe(0);
    expect(coins(spell, 2, 1)).toBe(0);
  });

  it('a plain word-order sentence keeps its reward when the hint places words', () => {
    expect(placedTilesForTier(sentence, 2)).toBe(0);
    expect(coins(sentence, 0, 0)).toBe(5);
    expect(coins(sentence, 0, 1)).toBe(5);
    expect(coins(sentence, 0, 2)).toBe(5);
    expect(coins(sentence, 1, 2)).toBe(2);
    expect(coins(sentence, 2, 0)).toBe(0);
  });

  it('sentence match: each pair the hint locks counts as a miss', () => {
    const board: EnglishItem = {
      kind: 'match-pairs',
      skillId: 'en-lwb-sentence-match',
      source: 'own',
      pairs: [
        { word: 'I kick the ball.', picture: '⚽' },
        { word: 'I play the drum.', picture: '🥁' },
        { word: 'My kite is in the sky.', picture: '🪁' },
      ],
    };
    expect(coins(board, 0, 0)).toBe(5);
    expect(coins(board, 0, 1)).toBe(2);
    expect(coins(board, 0, 2)).toBe(0);
    expect(coins(board, 1, 0)).toBe(2);
    const words: EnglishItem = { ...board, skillId: 'en-look-u2-words' };
    expect(placedTilesForTier(words, 2)).toBe(0);
  });
});

describe('sentence-match widget text', () => {
  const board: EnglishItem = {
    kind: 'match-pairs',
    skillId: 'en-lwb-sentence-match',
    source: 'own',
    pairs: [
      { word: 'I kick the ball.', picture: '⚽' },
      { word: 'My doll is red.', picture: '🪆' },
    ],
  };

  it('the speaker reads the sentences one after another', () => {
    expect(speakTextFor(board)).toBe('I kick the ball. My doll is red.');
  });

  it('the gloss names the LOOK words inside the sentences', () => {
    const words = glossesFor(board).map((g) => g.word);
    expect(words).toEqual(expect.arrayContaining(['ball', 'red', 'doll']));
  });

  it('a plain word match keeps its phrases whole', () => {
    const plain: EnglishItem = {
      kind: 'match-pairs',
      skillId: 'en-look-u2-words',
      source: 'own',
      pairs: [
        { word: 'teddy bear', picture: '🧸' },
        { word: 'kite', picture: '🪁' },
      ],
    };
    expect(speakTextFor(plain)).toBe('teddy bear, kite');
    expect(glossesFor(plain).map((g) => g.word)).toEqual(['teddy bear', 'kite']);
  });
});
