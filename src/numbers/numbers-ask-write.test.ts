// The step that asks for the number never repeats the last sentence of the story
// above it word for word, in either language, in any form that uses that step.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { NUMBER_SKILLS, numberItemForSkill } from './number-item-for-skill';
import { renderNumbersPrompt } from './numbers-strings';

afterEach(() => setLanguage('vi'));

const lastSentence = (text: string): string => text.split(/(?<=[.?!])\s+/).at(-1) ?? text;

describe('the write-the-number step', () => {
  it('never repeats the last sentence of the story, in vi or en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let asked = 0;
      for (const id of NUMBER_SKILLS)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 0; seed < 40; seed++) {
            const item = numberItemForSkill(id, mulberry32(seed), tier);
            for (const step of item.steps) {
              if (step.prompt.key !== 'askWrite') continue;
              asked++;
              const story = renderNumbersPrompt(item.story);
              const question = renderNumbersPrompt(step.prompt);
              expect(question, `${lang} ${id} tier ${tier} seed ${seed}: "${story}"`).not.toBe(
                lastSentence(story),
              );
            }
          }
      expect(asked, `${lang} forms asking to write the number`).toBeGreaterThan(0);
    }
  });
});
