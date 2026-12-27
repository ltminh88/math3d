// Every question of the game finds its own words: the ones of grade 1 in their tables, all others
// through the renderer of their family.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { renderPromptFor } from './family-prompt-registry';
import { familyOfSkill, itemForSkill } from './item-for-skill';
import { wordsForSkill } from './words-for-skill';

afterEach(() => setLanguage('vi'));

describe('wordsForSkill', () => {
  it('reads a grade-1 question in both languages', () => {
    const { story } = itemForSkill('g1-count-to-5', mulberry32(1), 1);
    expect(wordsForSkill('g1-count-to-5')(story)).toMatch(/^Có mấy .+\?$/);
    setLanguage('en');
    expect(wordsForSkill('g1-count-to-5')(story)).toMatch(/^How many .+ are there\?$/);
  });

  it('has no words for a step that is asked by the question above it', () => {
    expect(wordsForSkill('g1-count-to-5')({ key: '' })).toBe('');
  });

  it('reads every other skill through its family', () => {
    for (const id of [
      'num-compare-1000',
      'wp-times-then-add',
      'geo-shape-count',
      'clock-read-5min',
    ]) {
      const { story } = itemForSkill(id, mulberry32(3), 1);
      expect(wordsForSkill(id)(story)).toBe(renderPromptFor(familyOfSkill(id))(story));
    }
  });
});
