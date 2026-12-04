import { describe, expect, it } from 'vitest';
import type { TrueFalseItem } from '../../english/english-types';
import { ENGLISH_KIND_TRAITS, kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

const item: TrueFalseItem = {
  kind: 'true-false',
  skillId: 'en-lwb-true-false',
  source: 'own',
  pictures: ['⚽', '⚽', '⚽'],
  sentence: 'There are three balls.',
  answer: true,
};

describe('true-false widget text', () => {
  it('the speaker reads the sentence', () => {
    expect(speakTextFor(item)).toBe('There are three balls.');
    expect(kindTraits('true-false').speakPrompt).toBe(true);
  });

  it('glosses the sentence words found in the LOOK bank', () => {
    const words = glossesFor(item).map((g) => g.word);
    expect(words).toContain('three');
    expect(words).toContain('ball');
  });

  it('only true-false is a two-choice kind: no hint, and any miss pays nothing', () => {
    for (const [kind, traits] of Object.entries(ENGLISH_KIND_TRAITS)) {
      expect(traits.anyMissPaysNothing, kind).toBe(kind === 'true-false');
      expect(Object.keys(traits), kind).not.toContain('revealAfterMisses');
    }
  });
});
