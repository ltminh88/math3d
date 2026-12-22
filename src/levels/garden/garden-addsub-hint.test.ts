// The add/sub round borrows arithmetic skills, which are not garden skills: asking for a
// hint there must route to the arithmetic hints, not throw.
import { describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { gardenHintText } from './garden-hints';
import { gardenStrings } from './garden-strings';

const gs = gardenStrings(defineStrings);
const SKILLS = [
  'add-sub-bug-choice',
  'add-sub-true-false',
  'add-sub-compare-estimate',
  'add-sub-number-line',
  'add-sub-bar-model-wp',
  'add-sub-column',
];

describe('garden add/sub round hints', () => {
  it('every rung answers in both languages for every borrowed skill', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const skill of SKILLS) {
        for (let seed = 1; seed <= 10; seed++) {
          const item = itemForSkill(skill, mulberry32(seed), 2);
          for (const rung of [1, 2, 3, 4] as const) {
            const text = gardenHintText(gs, rung, item, 0);
            expect(text.length, `${lang} ${skill} rung ${rung}`).toBeGreaterThan(0);
            expect(text).not.toContain('garden.');
          }
        }
      }
    }
    setLanguage('vi');
  });
});
