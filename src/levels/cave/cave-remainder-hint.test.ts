import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { evalExpr } from '../../reasoning/expression-eval';
import { buildCaveChambers, type CaveChamber } from './cave-chamber-formats';
import { caveHintText } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
afterEach(() => setLanguage('vi'));

const chamber = (skill: string, box: number, seed: number): CaveChamber => {
  const [c] = buildCaveChambers([skill], { [`sk:${skill}`]: { box } } as never, mulberry32(seed));
  if (!c) throw new Error(`${skill} box${box} s${seed}: no chamber`);
  return c;
};

describe('cave remainder and true/false fix hints', () => {
  it('ceil: the need step adds one to the full cars already worked out (vi and en)', () => {
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const lead = lang === 'vi' ? 'Phép tính của bước này:' : 'This step’s calculation:';
      const rem = lang === 'vi' ? '(dư ?)' : '(remainder ?)';
      for (let seed = 0; seed < 200; seed++) {
        const c = chamber('div-rem-ceil', 1, seed);
        const [first, second] = c.steps;
        if (first?.kind !== 'number' || second?.kind !== 'number') throw new Error('shape');
        const p = c.item.story.params as { total: number; per: number };
        // The generator always leaves a remainder, so one more car is
        // exactly the step's answer: "done + 1" cannot mislead.
        expect(p.total - p.per * first.answer, `s${seed}`).toBeGreaterThan(0);
        expect(p.total - p.per * first.answer, `s${seed}`).toBeLessThan(p.per);
        const want = `${first.answer} + 1`;
        const text = caveHintText(cs, 3, c, 1);
        expect(text, `${lang} s${seed}: ${text}`).toContain(`${lead} ${want} = ?`);
        expect(text, `${lang} s${seed}: ${text}`).not.toContain(rem);
        expect(evalExpr(want)).toBe(second.answer);
        checked++;
      }
      // One-step boxes keep the division with remainder as the start.
      for (const box of [3, 5])
        for (let seed = 0; seed < 50; seed++) {
          const c = chamber('div-rem-ceil', box, seed);
          const p = c.item.story.params as { total: number; per: number };
          expect(caveHintText(cs, 3, c, 0)).toContain(`${p.total} : ${p.per} = ? ${rem}`);
        }
    }
    expect(checked).toBe(400);
  });

  it('floor: the leftover step subtracts the full boxes already worked out (vi and en)', () => {
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const lead = lang === 'vi' ? 'Phép tính của bước này:' : 'This step’s calculation:';
      const rem = lang === 'vi' ? '(dư ?)' : '(remainder ?)';
      for (const box of [1, 5])
        for (let seed = 0; seed < 200; seed++) {
          const c = chamber('div-rem-floor', box, seed);
          const [first, second] = c.steps;
          if (first?.kind !== 'number' || second?.kind !== 'number') throw new Error('shape');
          const p = c.item.story.params as { total: number; per: number };
          const want = `${p.total} − ${p.per} × ${first.answer}`;
          const text = caveHintText(cs, 3, c, 1);
          const where = `${lang} box${box} s${seed} ${c.item.story.key}: ${text}`;
          expect(text, where).toContain(`${lead} ${want} = ?`);
          expect(text, where).not.toContain(rem);
          expect(evalExpr(want), where).toBe(second.answer);
          checked++;
        }
    }
    expect(checked).toBe(800);
  });

  it('fixRem and fixEq: rung 3 falls back to the rung-2 rule (vi and en)', () => {
    // The fix question already states the division / expression, so a
    // lead-in repeating it says the same calculation twice in one hint.
    const checked = { fixRem: 0, fixEq: 0 };
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const before = lang === 'vi' ? 'Làm phép tính này trước:' : 'How to start:';
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 200; seed++) {
          const c = chamber('tf-explain', box, seed);
          c.steps.forEach((step, stepIndex) => {
            if (step.prompt.key !== 'fixRem' && step.prompt.key !== 'fixEq') return;
            const text = caveHintText(cs, 3, c, stepIndex);
            const where = `${lang} box${box} s${seed} ${step.prompt.key}: ${text}`;
            expect(text, where).toBe(caveHintText(cs, 2, c, stepIndex));
            expect(text, where).not.toContain(before);
            checked[step.prompt.key as keyof typeof checked]++;
          });
        }
    }
    expect(checked.fixRem).toBeGreaterThan(100);
    expect(checked.fixEq).toBeGreaterThan(50);
  });
});
