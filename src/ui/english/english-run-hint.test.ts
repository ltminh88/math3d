import { describe, expect, it, vi } from 'vitest';
import type { EnglishItem } from '../../english/english-types';
import { runHintStep } from './english-run-hint';

const spell: EnglishItem = {
  kind: 'order-words',
  skillId: 'en-lwb-spell',
  source: 'own',
  words: ['c', 'a', 't'],
  picture: '🐱',
};
const sentence: EnglishItem = {
  kind: 'order-words',
  skillId: 'en-look-u2-pattern',
  source: 'own',
  words: ['This', 'is', 'my', 'ball'],
};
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
const placeSticker: EnglishItem = {
  kind: 'place-sticker',
  skillId: 'en-lwb-place-sticker',
  source: 'own',
  instruction: 'Put the ball under the desk.',
  stickers: [
    { word: 'ball', picture: '⚽' },
    { word: 'doll', picture: '🪆' },
    { word: 'robot', picture: '🤖' },
  ],
  places: [
    { phrase: 'under the desk', anchor: 'desk', picture: '🪑' },
    { phrase: 'on the bag', anchor: 'bag', picture: '🎒' },
    { phrase: 'next to the book', anchor: 'book', picture: '📖' },
  ],
  answerSticker: 0,
  answerPlace: 0,
};
const colorByText: EnglishItem = {
  kind: 'color-by-text',
  skillId: 'en-lwb-color-by-text',
  source: 'own',
  sentence: 'The cat is orange.',
  colors: [
    { word: 'orange', picture: '🟠' },
    { word: 'blue', picture: '🔵' },
    { word: 'green', picture: '🟢' },
  ],
  objects: [
    { word: 'cat', picture: '🐱' },
    { word: 'dog', picture: '🐶' },
    { word: 'rabbit', picture: '🐰' },
  ],
  answerColor: 0,
  answerObject: 0,
};
  source: 'own',
  prompt: 'Who is kind?',
  value: 'kind',
  hint: 'Look for someone sharing.',
  options: [
    { word: 'ball', picture: 'data:image/svg+xml,a' },
    { word: 'kite', picture: 'data:image/svg+xml,b' },
    { word: 'doll', picture: 'data:image/svg+xml,c' },
  ],
  answer: 0,
};
const casePair: EnglishItem = {
  kind: 'case-pair',
  skillId: 'en-lwb-case-pair',
  source: 'own',
  prompt: 'Which letter goes with A?',
  letter: 'a',
  keyWord: 'apple',
  choices: ['b', 'a', 'e', 'g'],
  answer: 1,
};
const fill: EnglishItem = {
  kind: 'fill-pattern',
  skillId: 'en-look-u2-pattern',
  source: 'own',
  sentence: ['This', 'is', 'my', 'ball'],
  blankIndex: 3,
  options: ['ball', 'kite', 'robot'],
  picture: '⚽',
};

const widget = (did: boolean) => ({ helpOnce: vi.fn(() => did) });

describe('runHintStep', () => {
  it('spelling: each rung places a letter and says so', () => {
    const w = widget(true);
    expect(runHintStep(spell, 1, w)).toEqual({ placed: true, message: 'hintLetterPlaced' });
    expect(runHintStep(spell, 2, w)).toEqual({ placed: true, message: 'hintLetterPlacedAgain' });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

  it('spelling: a hint that places nothing is not counted and says everything is in place', () => {
    for (const rung of [1, 2]) {
      expect(runHintStep(spell, rung, widget(false))).toEqual({
        placed: false,
        message: 'hintTilesInPlace',
      });
    }
  });

  it('a word-order sentence says a word was placed', () => {
    expect(runHintStep(sentence, 1, widget(true))).toEqual({
      placed: true,
      message: 'hintWordPlaced',
    });
    expect(runHintStep(sentence, 2, widget(true))).toEqual({
      placed: true,
      message: 'hintWordPlacedAgain',
    });
  });

  it('sentence match: each rung locks one pair and says so', () => {
    const w = widget(true);
    expect(runHintStep(board, 1, w)).toEqual({ placed: true, message: 'hintPairMatched' });
    expect(runHintStep(board, 2, w)).toEqual({ placed: true, message: 'hintPairMatchedAgain' });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

  it('a word match: rung 1 only encourages, rung 2 locks its first pair', () => {
    const words: EnglishItem = { ...board, skillId: 'en-look-u2-words' };
    const w = widget(true);
    expect(runHintStep(words, 1, w)).toEqual({ placed: false, message: 'hintEncourage' });
    expect(runHintStep(words, 2, w)).toEqual({ placed: true, message: 'hintPairMatched' });
  });

  it('place-sticker: rung 1 lights the place, rung 2 lights the sticker', () => {
    const w = widget(true);
    expect(runHintStep(placeSticker, 1, w)).toEqual({ placed: true, message: 'hintPlaceShown' });
    expect(runHintStep(placeSticker, 2, w)).toEqual({
      placed: true,
      message: 'hintStickerShown',
    });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

  it('color-by-text: rung 1 lights the thing, rung 2 lights the color', () => {
    const w = widget(true);
    expect(runHintStep(colorByText, 1, w)).toEqual({ placed: true, message: 'hintObjectShown' });
    expect(runHintStep(colorByText, 2, w)).toEqual({
      placed: true,
      message: 'hintColorShown',
    });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

    const w = widget(true);
      placed: true,
      message: 'hintValueShown',
    });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

  it('case-pair: rung 1 says the key word, rung 2 lights the letter', () => {
    const w = widget(true);
    expect(runHintStep(casePair, 1, w)).toEqual({ placed: true, message: 'hintCasePairSound' });
    expect(runHintStep(casePair, 2, w)).toEqual({ placed: true, message: 'hintCasePairShown' });
    expect(w.helpOnce).toHaveBeenCalledTimes(2);
  });

  it('a fill: rung 1 only encourages, rung 2 removes one wrong option', () => {
    const w = widget(true);
    expect(runHintStep(fill, 1, w)).toEqual({ placed: false, message: 'hintEncourage' });
    expect(w.helpOnce).not.toHaveBeenCalled();
    expect(runHintStep(fill, 2, w)).toEqual({ placed: true, message: 'hintNarrowed' });
    expect(w.helpOnce).toHaveBeenCalledTimes(1);
  });
});
