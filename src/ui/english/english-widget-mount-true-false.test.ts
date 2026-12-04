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

  it('true-false offers no hint, pays nothing after any miss and never reveals after two', () => {
    const traits = ENGLISH_KIND_TRAITS['true-false'];
    expect(traits.anyMissPaysNothing).toBe(true);
    expect(traits.revealAfterMisses).toBe(3);
  });
});
