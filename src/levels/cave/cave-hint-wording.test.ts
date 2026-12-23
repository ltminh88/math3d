import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { buildCaveChambers, CAVE_SKILLS } from './cave-chamber-formats';
import { caveHintText, renderOf } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
afterEach(() => setLanguage('vi'));

describe('cave hint wording', () => {
  it('no rung restates the question, and every rung fits 79 characters', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const tier of [1, 2, 3] as const) {
        const box = tier === 1 ? 1 : tier === 2 ? 3 : 5;
        const stats = Object.fromEntries(CAVE_SKILLS.map((id) => [`sk:${id}`, { box }]));
        for (let seed = 1; seed <= 25; seed++)
          for (const c of buildCaveChambers(CAVE_SKILLS, stats as never, mulberry32(seed)))
            c.steps.forEach((step, i) => {
              const ask = renderOf(c.family)(step.prompt);
              for (const rung of [2, 3] as const) {
                const text = caveHintText(cs, rung, c, i);
                const where = `${lang} ${c.skillId} t${tier} s${seed} step ${i} rung ${rung}: ${text}`;
                expect(text.length, where).toBeLessThanOrEqual(79);
                if (ask.length > 12) expect(text.includes(ask), where).toBe(false);
              }
            });
      }
    }
  });

  it('choose-all rung 3 names no sentence, in vi and en', () => {
    for (const [lang, want] of [
      ['vi', 'Có một câu chưa đúng đâu. Kiểm tra từng câu nhé.'],
      ['en', 'One sentence is not true. Check each one.'],
    ] as const) {
      setLanguage(lang);
      for (let seed = 1; seed <= 30; seed++) {
        const [all] = buildCaveChambers(['choose-all-correct'], {}, mulberry32(seed));
        if (!all) throw new Error('no chamber');
        const step = all.steps[0];
        const hasWrong = step?.kind === 'multi' && step.options.some((o) => !o.correct);
        if (hasWrong) expect(caveHintText(cs, 3, all, 0)).toBe(want);
      }
    }
  });
});
