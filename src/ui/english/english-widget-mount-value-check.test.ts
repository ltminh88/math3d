import { describe, expect, it } from 'vitest';
import type { ValueCheckItem } from '../../english/english-types';
import { ENGLISH_KIND_TRAITS, kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

const item: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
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

describe('value-check widget text', () => {
  it('the run speaker reads the prompt; the value word glosses first', () => {
    expect(speakTextFor(item)).toBe('Who is kind?');
    const glosses = glossesFor(item);
    expect(glosses[0]).toEqual({ word: 'kind', vi: 'tốt bụng' });
    expect(glosses.map((g) => g.word)).toContain('ball');
  });

  it('keeps its hint, reveals after two misses, and pays a corrected second try', () => {
    expect(kindTraits('value-check')).toEqual({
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
