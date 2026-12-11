import { describe, expect, it } from 'vitest';
import type { ColorByTextItem } from '../../english/english-types';
import { ENGLISH_KIND_TRAITS, kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

const item: ColorByTextItem = {
  kind: 'color-by-text',
  skillId: 'en-lwb-color-by-text',
  source: 'own',
  sentence: 'The cat is orange.',
  colors: [
    { word: 'blue', picture: '🔵' },
    { word: 'orange', picture: '🟠' },
    { word: 'green', picture: '🟢' },
  ],
  objects: [
    { word: 'dog', picture: '🐶' },
    { word: 'rabbit', picture: '🐰' },
    { word: 'cat', picture: '🐱' },
  ],
  answerColor: 1,
  answerObject: 2,
};

describe('color-by-text widget text', () => {
  it('the run speaker reads the sentence; the sentence and choices gloss their LOOK words', () => {
    expect(speakTextFor(item)).toBe('The cat is orange.');
    const words = glossesFor(item).map((g) => g.word);
    expect(words).toContain('cat');
    expect(words).toContain('orange');
    expect(words).toContain('dog');
    expect(words).toContain('blue');
  });

  it('keeps its hint, reveals after two misses, and pays a corrected second try', () => {
    expect(kindTraits('color-by-text')).toEqual({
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
          kind === 'value-check'
          ? 2
          : 3,
      );
    }
  });
});
