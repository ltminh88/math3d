import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { buildCaveChambers } from './cave-chamber-formats';
import { caveHintText } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);

afterEach(() => setLanguage('vi'));

describe('true/false fix step hint lead-in', () => {
  it('names its own calculation on the how-much-more / how-many-times fix step (vi and en)', () => {
    // The shown expression works out exactly that step's answer
    // ("63 − 21" for "how much more", "64 : 16" for "how many times"),
    // so the lead-in is the step's own calculation, not "do this first".
    // Judging the sentence, and the expression-value fix step (whose
    // shown part is which part to work out first, never the whole
    // expression), keep do-first. Only the remainder fix question
    // states the whole division, so rung 3 there falls back to the
    // rung-2 rule instead of repeating it.
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const own = lang === 'vi' ? 'Phép tính của bước này:' : 'This step’s calculation:';
      const before = lang === 'vi' ? 'Làm phép tính này trước:' : 'How to start:';
      const checked = { fixMore: 0, fixTimes: 0, fixRem: 0, fixEq: 0 };
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 200; seed++) {
          const [c] = buildCaveChambers(
            ['tf-explain'],
            { 'sk:tf-explain': { box } } as never,
            mulberry32(seed),
          );
          if (!c) throw new Error(`box${box} s${seed}: no chamber`);
          c.steps.forEach((step, stepIndex) => {
            const text = caveHintText(cs, 3, c, stepIndex);
            const where = `${lang} box${box} s${seed} step ${stepIndex} ${step.prompt.key}: ${text}`;
            if (step.prompt.key === 'fixMore' || step.prompt.key === 'fixTimes') {
              expect(text, where).toContain(own);
              expect(text, where).not.toContain(before);
              checked[step.prompt.key as keyof typeof checked]++;
            } else if (step.prompt.key === 'fixRem') {
              expect(text, where).toBe(caveHintText(cs, 2, c, stepIndex));
              expect(text, where).not.toContain(before);
              expect(text, where).not.toContain(own);
              checked[step.prompt.key as keyof typeof checked]++;
            } else if (step.prompt.key === 'fixEq') {
              expect(text, where).toContain(before);
              expect(text, where).not.toContain(own);
              checked[step.prompt.key as keyof typeof checked]++;
            } else if (text.includes(before) || text.includes(own)) {
              expect(text, where).toContain(before);
            }
          });
        }
      for (const key of ['fixMore', 'fixTimes', 'fixRem', 'fixEq'] as const)
        expect(checked[key], `${lang} ${key}`).toBeGreaterThan(0);
    }
  });
});
