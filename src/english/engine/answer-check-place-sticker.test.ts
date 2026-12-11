import { describe, expect, it } from 'vitest';
import type { PlaceStickerItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: PlaceStickerItem = {
  kind: 'place-sticker',
  skillId: 'en-lwb-place-sticker',
  source: 'own',
  instruction: 'Put the ball under the desk.',
  stickers: [
    { word: 'doll', picture: '🪆' },
    { word: 'ball', picture: '⚽' },
    { word: 'robot', picture: '🤖' },
  ],
  places: [
    { phrase: 'on the bag', anchor: 'bag', picture: '🎒' },
    { phrase: 'next to the book', anchor: 'book', picture: '📖' },
    { phrase: 'under the desk', anchor: 'desk', picture: '🪑' },
  ],
  answerSticker: 1,
  answerPlace: 2,
};

describe('place-sticker answer check', () => {
  it('is right only when both the sticker and the place are right', () => {
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 1, place: 2 })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 0, place: 2 }).correct).toBe(false);
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 1, place: 0 }).correct).toBe(false);
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 0, place: 0 }).correct).toBe(false);
  });

  it('records the wrong sticker first, else the wrong place after the tray', () => {
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 0, place: 2 }).wrongPickIndex).toBe(
      0,
    );
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 0, place: 0 }).wrongPickIndex).toBe(
      0,
    );
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 1, place: 0 }).wrongPickIndex).toBe(
      3,
    );
    expect(checkAnswer(item, { kind: 'place-sticker', sticker: 1, place: 1 }).wrongPickIndex).toBe(
      4,
    );
  });

  it('exposes the sticker and place a spec taps, and gentle wrong feedback', () => {
    expect(expectedOf(item)).toEqual({ kind: 'place-sticker', sticker: 1, place: 2 });
    expect(englishWrongFeedback(item)).toBe('wrongPlaceSticker');
  });
});
