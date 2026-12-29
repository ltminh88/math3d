import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { evalExpr } from '../../reasoning/expression-eval';
import { buildCaveChambers, CAVE_SKILLS, type CaveChamber } from './cave-chamber-formats';
import { caveHintText, renderOf } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
afterEach(() => setLanguage('vi'));

const chamber = (skill: string, box: number, seed: number): CaveChamber => {
  const [c] = buildCaveChambers([skill], { [`sk:${skill}`]: { box } } as never, mulberry32(seed));
  if (!c) throw new Error(`${skill} box${box} s${seed}: no chamber`);
  return c;
};

/** The calculation of the later step itself, from the story numbers and
 * the answer already given: rung 3 must show this, not the first
 * calculation the child has already done, or the child is invited to
 * answer with its result. Null: no calculation of its own, so rung 3
 * falls back to the rung-2 rule. Undefined: not one of these forms. */
function wantLater(c: CaveChamber): string | null | undefined {
  const p = c.item.story.params as Record<string, number>;
  const done = c.steps[0]?.kind === 'number' ? c.steps[0].answer : null;
  switch (c.item.story.key) {
    case 'exprValue': {
      const text = String(c.item.story.params?.text);
      const bracket = /\(([^()]+)\)/.exec(text);
      const part = bracket ? bracket[0] : (/\d+ [×:] \d+/.exec(text)?.[0] ?? '');
      return text.replace(part, String(done));
    }
    case 'exprStoryEat':
    case 'exprStoryBox':
      return done !== null ? `${done} − ${p.e}` : `${p.p} × ${p.n} − ${p.e}`;
    case 'exprStoryShare':
    case 'exprStoryShareFriends':
      return `(${p.a} + ${p.b}) : ${p.n}`;
    case 'circleRow':
      return `${done} × ${p.count}`;
    case 'rectArea':
      return null;
    case 'rectPerim':
      return `${done} × 2`;
    case 'rectPerimBack':
      return `${done} − ${p.a}`;
    case 'fenceGate':
      return `${done} − ${p.g}`;
    default:
      return undefined;
  }
}

const AFFECTED: Readonly<Record<string, readonly number[]>> = {
  'expr-order': [1],
  'expr-brackets': [1],
  'expr-from-story': [1, 3, 5],
  'geo-radius-diameter': [5],
  'meas-area-rect': [3],
  'meas-perimeter-rect': [1, 5],
  'meas-wp-fence': [3],
};

describe('cave rung 3 on a later step', () => {
  it('expr-from-story first step reads per-bag × bags (vi and en)', () => {
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const box of [1, 3])
        for (let seed = 0; seed < 200; seed++) {
          const c = chamber('expr-from-story', box, seed);
          if (!['exprStoryEat', 'exprStoryBox'].includes(c.item.story.key)) continue;
          const p = c.item.story.params as Record<string, number>;
          const text = caveHintText(cs, 3, c, 0);
          const where = `${lang} box${box} s${seed} ${c.item.story.key}: ${text}`;
          expect(text, where).toContain(`${p.p} × ${p.n}`);
          if (p.n !== p.p) {
            expect(text, where).not.toContain(`${p.n} × ${p.p}`);
            checked++;
          }
        }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('never presents the first calculation again after the first step (vi and en)', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const firstCalc = lang === 'vi' ? 'Phép tính đầu tiên:' : 'The first calculation:';
      const before = lang === 'vi' ? 'Làm phép tính này trước:' : 'How to start:';
      for (const skill of CAVE_SKILLS)
        for (const box of [1, 3, 5])
          for (let seed = 0; seed < 200; seed++) {
            const c = chamber(skill, box, seed);
            c.steps.forEach((step, stepIndex) => {
              if (stepIndex === 0) return;
              const text = caveHintText(cs, 3, c, stepIndex);
              const where = `${lang} ${skill} box${box} s${seed} step ${stepIndex} ${step.prompt.key}: ${text}`;
              expect(text, where).not.toContain(firstCalc);
              // Judging a sentence is the only later step that still does a
              // calculation before answering: its remainder / expression
              // value is the step's own work, not a step already done.
              if (text.includes(before))
                expect(['fixRem', 'fixEq'], where).toContain(step.prompt.key);
            });
          }
    }
  });

  it('shows the later step’s own calculation, or the rung-2 rule when it has none', () => {
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const lead = lang === 'vi' ? 'Phép tính của bước này:' : 'This step’s calculation:';
      for (const [skill, boxes] of Object.entries(AFFECTED))
        for (const box of boxes)
          for (let seed = 0; seed < 200; seed++) {
            const c = chamber(skill, box, seed);
            if (c.steps.length < 2) continue;
            const want = wantLater(c);
            if (want === undefined) continue;
            const stepIndex = c.steps.length - 1;
            const text = caveHintText(cs, 3, c, stepIndex);
            const where = `${lang} ${skill} box${box} s${seed} ${c.item.story.key}: ${text}`;
            if (want === null) {
              expect(text, where).toBe(caveHintText(cs, 2, c, stepIndex));
            } else {
              expect(text, where).toContain(
                `${lead} ${lang === 'en' ? want.replaceAll(' : ', ' ÷ ') : want} = ?`,
              );
              // The shown calculation must work out this step's answer,
              // on choice steps too, not only match a copy of the formula.
              const step = c.steps[stepIndex];
              if (step?.kind === 'number') expect(evalExpr(want), where).toBe(step.answer);
              if (step?.kind === 'choice') {
                const right = step.options.find((o) => o.correct);
                const label = right ? renderOf(c.family)(right.label) : '';
                expect(evalExpr(want), where).toBe(Number(label.match(/\d+/)?.[0]));
              }
            }
            checked++;
          }
    }
    // 10 skill/box pairs × 200 seeds × 2 languages, minus the chambers
    // with a single step or another story form: the sweep must stay wide.
    expect(checked).toBeGreaterThan(2500);
  });
});
