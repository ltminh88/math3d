// Measurement screens write numbers the textbook way, like the rest of the
// game: "1 000 g", never "1000 g" — in the story, the question and the
// options, in both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from '../practice/item-for-skill';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { renderMeasurementPrompt } from './measurement-strings';

const SKILLS = [
  'meas-gram',
  'meas-gram-calc',
  'meas-ml',
  'meas-ml-calc',
  'meas-len-compare',
  'meas-len-convert',
  'meas-len-convert-far',
  'meas-temperature',
];

afterEach(() => setLanguage('vi'));

describe('measurement number grouping', () => {
  it('groups every number from 1000 up on the eight skills', () => {
    const bare: string[] = [];
    let grouped = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of SKILLS)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 200; seed++) {
            const item = itemForSkill(id, mulberry32(seed * 7919 + tier), tier);
            const texts = [renderMeasurementPrompt(item.story)];
            for (const step of playableSteps(item)) {
              texts.push(renderMeasurementPrompt(step.prompt));
              if (step.kind === 'choice' || step.kind === 'multi')
                for (const option of step.options)
                  texts.push(renderMeasurementPrompt(option.label));
            }
            for (const text of texts) {
              if (/\d{4,}/.test(text)) bare.push(`${lang} ${id}: ${text}`);
              if (/\d\u202F\d{3}/.test(text)) grouped++;
            }
          }
    }
    expect(grouped).toBeGreaterThan(0);
    expect([...new Set(bare)].sort()).toEqual([]);
  });
});
