import { describe, expect, it } from 'vitest';
import type { CasePairItem } from '../../english/english-types';
import { kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';

const item: CasePairItem = {
  kind: 'case-pair',
  skillId: 'en-lwb-case-pair',
  source: 'own',
  prompt: 'Which letter goes with A?',
  letter: 'a',
  keyWord: 'apple',
  choices: ['b', 'a', 'e', 'g'],
  answer: 1,
};

describe('case-pair widget text', () => {
  it('the run speaker reads the prompt; the letter pair glosses first', () => {
    expect(speakTextFor(item)).toBe('Which letter goes with A?');
    const glosses = glossesFor(item);
    expect(glosses[0]).toEqual({ word: 'A a', vi: 'chữ A' });
  });

  it('keeps its hint, reveals after two misses, and pays a corrected second try', () => {
    expect(kindTraits('case-pair')).toEqual({
      speakPrompt: true,
      helpOnceOnRung1: true,
      anyMissPaysNothing: false,
      revealAfterMisses: 2,
    });
  });
});
