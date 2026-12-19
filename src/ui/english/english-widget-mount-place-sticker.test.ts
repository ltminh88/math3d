import { describe, expect, it } from 'vitest';
import type { PlaceStickerItem } from '../../english/english-types';
import { ENGLISH_KIND_TRAITS, kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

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

describe('place-sticker widget text', () => {
  it('the run speaker reads the command; the command and choices gloss their LOOK words', () => {
    expect(speakTextFor(item)).toBe('Put the ball under the desk.');
    const words = glossesFor(item).map((g) => g.word);
    expect(words).toContain('ball');
    expect(words).toContain('desk');
    expect(words).toContain('doll');
    expect(words).toContain('bag');
  });

  it('keeps its hint, reveals after two misses, and pays a corrected second try', () => {
    expect(kindTraits('place-sticker')).toEqual({
      speakPrompt: true,
      helpOnceOnRung1: true,
      anyMissPaysNothing: false,
      revealAfterMisses: 2,
    });
    for (const [kind, traits] of Object.entries(ENGLISH_KIND_TRAITS)) {
      expect(traits.revealAfterMisses, kind).toBe(
        kind === 'number-pictures' ||
          kind === 'place-sticker' ||
          kind === 'color-by-text' ||
          kind === 'case-pair' ||
          kind === 'value-check'
          ? 2
          : 3,
      );
    }
  });
});
