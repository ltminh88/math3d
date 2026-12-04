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

  it('shows the answer after two misses; every other kind keeps three', () => {
    for (const [kind, traits] of Object.entries(ENGLISH_KIND_TRAITS)) {
      expect(traits.revealAfterMisses, kind).toBe(kind === 'true-false' ? 2 : 3);
    }
  });
});
