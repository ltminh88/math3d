import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { evalExpr } from '../../reasoning/expression-eval';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { buildCaveChambers, CAVE_SKILLS, type CaveChamber } from './cave-chamber-formats';
import { caveHintText, firstStepExpression, renderOf } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);

/** What the child already sees: the story, the steps up to now and the answers given. */
function visibleText(c: CaveChamber, stepIndex: number): string {
  const render = renderOf(c.family);
  const parts = [render(c.item.story)];
  c.steps.slice(0, stepIndex + 1).forEach((s, i) => {
    parts.push(render(s.prompt));
    if (s.kind === 'verdict') parts.push(render(s.statement));
    if (i < stepIndex && s.kind === 'number') parts.push(String(s.answer));
  });
  return parts.join(' ');
}

function hiddenAnswer(c: CaveChamber, step: ReasoningStep): string | number | null {
  if (step.kind === 'number') return step.answer;
  if (step.kind === 'choice') {
    const right = step.options.find((o) => o.correct);
    return right ? renderOf(c.family)(right.label) : null;
  }
  return null;
}

const chambersFor = (tier: SkillTier, seed: number) => {
  const box = tier === 1 ? 1 : tier === 2 ? 3 : 5;
  const stats = Object.fromEntries(CAVE_SKILLS.map((id) => [`sk:${id}`, { box }]));
  return buildCaveChambers(CAVE_SKILLS, stats as never, mulberry32(seed));
};

describe('cave hints', () => {
  it('no rung shows the result the step asks for (every skill × tier × step)', () => {
    for (const tier of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 25; seed++) {
        for (const c of chambersFor(tier, seed)) {
          c.steps.forEach((step, stepIndex) => {
            const seen = visibleText(c, stepIndex);
            const answer = hiddenAnswer(c, step);
            for (const rung of [1, 2, 3] as const) {
              const text = caveHintText(cs, rung, c, stepIndex);
              const where = `${c.skillId} t${tier} s${seed} step ${stepIndex} rung ${rung}`;
              expect(text.length, where).toBeGreaterThan(10);
              if (typeof answer === 'number' && numbers(text).includes(answer)) {
                expect(numbers(seen), `${where}: ${text}`).toContain(answer);
              }
              if (typeof answer === 'string' && !seen.includes(answer)) {
                expect(text.includes(answer), `${where}: ${text}`).toBe(false);
              }
            }
          });
        }
      }
    }
  });

  it('works the first step with a "?" result, and choose-all names no sentence', () => {
    const [wp] = buildCaveChambers(['wp-times-then-add'], {}, mulberry32(2));
    const { a, n } = (wp?.item.story.params ?? {}) as { a: number; n: number };
    expect(firstStepExpression(wp as CaveChamber)).toBe(`${a} × ${n}`);
    expect(caveHintText(cs, 3, wp as CaveChamber, 0)).toContain(`${a} × ${n} = ?`);
    for (let seed = 1; seed <= 30; seed++) {
      const [all] = buildCaveChambers(['choose-all-correct'], {}, mulberry32(seed));
      const step = all?.steps[0];
      if (!all || step?.kind !== 'multi') throw new Error('choose-all is one multi step');
      const wrong = step.options
        .filter((o) => !o.correct)
        .map((o) => renderOf('reasoning')(o.label));
      const text = caveHintText(cs, 3, all, 0);
      if (wrong.length > 0) expect(wrong.some((w) => text.includes(w))).toBe(false);
    }
  });

  it('every phase-02 word-problem frame has a first-step expression', () => {
    // A new context draws a new story key; a key missing from FIRST_STEP makes rung 3
    // fall back to the generic ask and the child loses the first calculation.
    const wpSkills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-compare',
      'wp-difference-compare',
    ];
    for (const skill of wpSkills)
      for (let seed = 1; seed <= 40; seed++) {
        const [c] = buildCaveChambers([skill], {}, mulberry32(seed));
        const expr = firstStepExpression(c as CaveChamber);
        expect(expr, `${skill} s${seed} ${c?.item.story.key}`).not.toBeNull();
      }
    // The shared compare frames take their operation from the skill, not the key.
    for (let seed = 1; seed <= 40; seed++) {
      const [times] = buildCaveChambers(['wp-times-compare'], {}, mulberry32(seed));
      const [diff] = buildCaveChambers(['wp-difference-compare'], {}, mulberry32(seed));
      if (times?.item.story.key.startsWith('wpCompare'))
        expect(firstStepExpression(times as CaveChamber)).toContain(':');
      if (diff?.item.story.key.startsWith('wpCompare'))
        expect(firstStepExpression(diff as CaveChamber)).toContain('−');
    }
  });

  it('rung 2 draws the line diagram for word problems and does not restate the question', () => {
    const [wp] = buildCaveChambers(['wp-unit-then-times'], {}, mulberry32(5));
    const text = caveHintText(cs, 2, wp as CaveChamber, 0);
    expect(text).toContain('sơ đồ đoạn thẳng');
    expect(text).not.toContain(
      renderOf('reasoning')((wp as CaveChamber).steps[0]?.prompt ?? { key: '' }),
    );
  });

  afterEach(() => setLanguage('vi'));

  it('the circle hints say "two radii" (KNTT B17), never "twice"/"half", in vi and en', () => {
    const circle = Array.from({ length: 40 }, (_, seed) => chambersFor(2, seed))
      .flat()
      .find((c) => c.item.story.key === 'circleD');
    if (!circle) throw new Error('no circleD chamber');
    const texts = (lang: 'vi' | 'en') => {
      setLanguage(lang);
      return [2, 3].map((rung) => caveHintText(cs, rung, circle, 0)).join(' ');
    };
    const vi = texts('vi');
    expect(vi).toContain('hai bán kính');
    expect(vi).not.toMatch(/gấp đôi|nửa/);
    const en = texts('en');
    expect(en).toContain('two radii');
    expect(en).not.toMatch(/twice|half|nửa/);
  });

  it('compare rung 3 shows the operation of the step the child is on, tier 3', () => {
    // Tier 3 asks the other question first: times-compare starts with "how many
    // more" (subtract), difference-compare with "how many times" (divide). The
    // hint must follow the step, not the skill.
    for (const skill of ['wp-times-compare', 'wp-difference-compare'])
      for (let seed = 0; seed < 200; seed++) {
        const [c] = buildCaveChambers(
          [skill],
          { [`sk:${skill}`]: { box: 5 } } as never,
          mulberry32(seed),
        );
        if (!c) throw new Error(`${skill} s${seed}: no chamber`);
        expect(c.steps, `${skill} s${seed}`).toHaveLength(2);
        const { big, small } = c.item.story.params as { big: number; small: number };
        c.steps.forEach((step, stepIndex) => {
          const want = step.prompt.key.startsWith('askMore')
            ? `${big} − ${small} = ?`
            : `${big} : ${small} = ?`;
          expect(
            caveHintText(cs, 3, c, stepIndex),
            `${skill} s${seed} step ${stepIndex} ${step.prompt.key}`,
          ).toContain(want);
        });
      }
  });

  it('two-step rung 3 follows the step: the last step shows its own operation', () => {
    // Tier 1: the last step works from the first answer. Tier 2/3: the last
    // step shows the whole expression (tier 3 just chose it). Never the first
    // calculation again on the last step.
    const firstKeys = ['askOther', 'askOtherChairs', 'askOtherPacked', 'askUnit', 'askUnitCrate'];
    const wantOf = (c: CaveChamber, stepIndex: number): string => {
      const p = c.item.story.params as Record<string, number>;
      const step = c.steps[stepIndex];
      const before = c.steps[stepIndex - 1];
      const done = before?.kind === 'number' ? before.answer : null;
      const first = step?.prompt.key === 'pickExpr' || firstKeys.includes(step?.prompt.key ?? '');
      switch (c.skillId) {
        case 'wp-times-then-add':
          return first
            ? `${p.a} × ${p.n}`
            : done !== null
              ? `${done} + ${p.a}`
              : `${p.a} × ${p.n} + ${p.a}`;
        case 'wp-divide-then-add':
          return first
            ? `${p.a} : ${p.n}`
            : done !== null
              ? `${p.a} + ${done}`
              : `${p.a} : ${p.n} + ${p.a}`;
        case 'wp-more-less-then-total': {
          const sign = c.item.story.key.startsWith('wpMore') ? '+' : '−';
          return first
            ? `${p.a} ${sign} ${p.d}`
            : done !== null
              ? `${p.a} + ${done}`
              : `${p.a} + (${p.a} ${sign} ${p.d})`;
        }
        default:
          return first
            ? `${p.total} : ${p.boxes}`
            : done !== null
              ? `${done} × ${p.m}`
              : `${p.total} : ${p.boxes} × ${p.m}`;
      }
    };
    for (const skill of [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
    ])
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 200; seed++) {
          const [c] = buildCaveChambers(
            [skill],
            { [`sk:${skill}`]: { box } } as never,
            mulberry32(seed),
          );
          if (!c) throw new Error(`${skill} s${seed}: no chamber`);
          c.steps.forEach((step, stepIndex) => {
            const want = wantOf(c, stepIndex);
            const where = `${skill} box${box} s${seed} step ${stepIndex} ${step.prompt.key}`;
            expect(firstStepExpression(c, stepIndex), where).toBe(want);
            expect(caveHintText(cs, 3, c, stepIndex), where).toContain(`${want} = ?`);
          });
        }
  });

  it('a compare step without numeric big/small shows no expression, never "undefined"', () => {
    const [c] = buildCaveChambers(
      ['wp-times-compare'],
      { 'sk:wp-times-compare': { box: 5 } } as never,
      mulberry32(1),
    );
    if (!c) throw new Error('no chamber');
    const bare: CaveChamber = {
      ...c,
      item: { ...c.item, story: { key: c.item.story.key, params: {} } },
    };
    bare.steps.forEach((step, stepIndex) => {
      expect(step.prompt.key).toMatch(/^ask(More|Times)/);
      expect(firstStepExpression(bare, stepIndex)).toBeNull();
      expect(caveHintText(cs, 3, bare, stepIndex)).not.toContain('undefined');
    });
  });

  it('no word-problem step gets the "do this first" lead-in (vi and en)', () => {
    // The lead-in names the expression's role on every step: the step's own
    // calculation, or the problem's first calculation on the choose-the-
    // expression step. "Làm phép tính này trước" ("do this first") is kept
    // for judging a sentence and finishing a fence perimeter.
    const wpSkills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-compare',
      'wp-difference-compare',
    ];
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const first = lang === 'vi' ? 'Làm phép tính này trước' : 'How to start';
      const firstCalc = lang === 'vi' ? 'Phép tính đầu tiên' : 'The first calculation';
      const last = lang === 'vi' ? 'Phép tính của bước này' : 'This step’s calculation';
      for (const skill of wpSkills)
        for (const box of [1, 3, 5])
          for (let seed = 0; seed < 100; seed++) {
            const [c] = buildCaveChambers(
              [skill],
              { [`sk:${skill}`]: { box } } as never,
              mulberry32(seed),
            );
            if (!c) throw new Error(`${skill} s${seed}: no chamber`);
            c.steps.forEach((step, stepIndex) => {
              const text = caveHintText(cs, 3, c, stepIndex);
              const where = `${lang} ${skill} box${box} s${seed} step ${stepIndex}`;
              expect(text, where).not.toContain(first);
              if (step.prompt.key === 'pickExpr') expect(text, where).toContain(firstCalc);
              else expect(text, where).toContain(last);
            });
          }
    }
  });

  it('the expression in the rung-3 hint works out to the step answer', () => {
    // Independent check: read the expression out of the hint text and work it
    // out, without mirroring how the code picks the operation.
    const wpSkills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-compare',
      'wp-difference-compare',
    ];
    let checked = 0;
    for (const skill of wpSkills)
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 200; seed++) {
          const [c] = buildCaveChambers(
            [skill],
            { [`sk:${skill}`]: { box } } as never,
            mulberry32(seed),
          );
          if (!c) throw new Error(`${skill} s${seed}: no chamber`);
          c.steps.forEach((step, stepIndex) => {
            if (step.kind !== 'number') return;
            const text = caveHintText(cs, 3, c, stepIndex);
            const expr = /: (.+?) = \?/.exec(text)?.[1];
            const where = `${skill} box${box} s${seed} step ${stepIndex}: ${text}`;
            expect(expr, where).toBeDefined();
            expect(evalExpr(expr as string), where).toBe(step.answer);
            checked++;
          });
        }
    expect(checked).toBeGreaterThan(0);
  });

  it('rung 3 lead-in follows the role: own step, first calculation, or do-first', () => {
    const wpSkills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-compare',
      'wp-difference-compare',
    ];
    for (const skill of wpSkills)
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 100; seed++) {
          const [c] = buildCaveChambers(
            [skill],
            { [`sk:${skill}`]: { box } } as never,
            mulberry32(seed),
          );
          if (!c) throw new Error(`${skill} s${seed}: no chamber`);
          c.steps.forEach((step, stepIndex) => {
            const text = caveHintText(cs, 3, c, stepIndex);
            const where = `${skill} box${box} s${seed} step ${stepIndex}: ${text}`;
            expect(text, where).not.toContain('Làm phép tính này trước');
            expect(text, where).toContain(
              step.prompt.key === 'pickExpr' ? 'Phép tính đầu tiên:' : 'Phép tính của bước này:',
            );
          });
        }
    // True/false and the fence half-perimeter keep the do-first lead-in.
    let checked = 0;
    for (const skill of ['tf-explain', 'meas-wp-fence'])
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 100; seed++) {
          const [c] = buildCaveChambers(
            [skill],
            { [`sk:${skill}`]: { box } } as never,
            mulberry32(seed),
          );
          if (!c) throw new Error(`${skill} s${seed}: no chamber`);
          if (!firstStepExpression(c, 0)) continue;
          expect(caveHintText(cs, 3, c, 0), `${skill} box${box} s${seed}`).toContain(
            'Làm phép tính này trước:',
          );
          checked++;
        }
    expect(checked).toBeGreaterThan(0);
  });

  it('remainder rung 3 names this step’s division with a remainder to find', () => {
    let checked = 0;
    for (const skill of ['div-rem-floor', 'div-rem-ceil'])
      for (const box of [1, 3, 5])
        for (let seed = 0; seed < 200; seed++) {
          const [c] = buildCaveChambers(
            [skill],
            { [`sk:${skill}`]: { box } } as never,
            mulberry32(seed),
          );
          if (!c || !firstStepExpression(c, 0)) continue;
          const { total, per } = c.item.story.params as { total: number; per: number };
          // Only the first step does the division: a later step shows
          // its own calculation (one more car, or the leftover).
          const text = caveHintText(cs, 3, c, 0);
          expect(text, `${skill} box${box} s${seed} step 0`).toContain(
            `Phép tính của bước này: ${total} : ${per} = ? (dư ?)`,
          );
          checked++;
        }
    expect(checked).toBeGreaterThan(0);
  });

  it('remainder rung 3 in English names the remainder to find', () => {
    setLanguage('en');
    let checked = 0;
    for (const skill of ['div-rem-floor', 'div-rem-ceil'])
      for (let seed = 0; seed < 50; seed++) {
        const [c] = buildCaveChambers(
          [skill],
          { [`sk:${skill}`]: { box: 5 } } as never,
          mulberry32(seed),
        );
        if (!c || !firstStepExpression(c, 0)) continue;
        const { total, per } = c.item.story.params as { total: number; per: number };
        expect(caveHintText(cs, 3, c, 0), `${skill} s${seed}`).toContain(
          `This step’s calculation: ${total} : ${per} = ? (remainder ?)`,
        );
        checked++;
      }
    expect(checked).toBeGreaterThan(0);
  });

  it('cut-corner area rung 3 shows each step’s own area, not the first one again', () => {
    let checked = 0;
    for (let seed = 0; seed < 200; seed++) {
      const [c] = buildCaveChambers(
        ['meas-area-rect'],
        { 'sk:meas-area-rect': { box: 5 } } as never,
        mulberry32(seed),
      );
      if (!c) throw new Error(`s${seed}: no chamber`);
      const { a, b, c: cut } = c.item.story.params as { a: number; b: number; c: number };
      const wants = [`${a} × ${b}`, `${cut} × ${cut}`, `${a * b} − ${cut * cut}`];
      c.steps.forEach((step, stepIndex) => {
        const text = caveHintText(cs, 3, c, stepIndex);
        const where = `s${seed} step ${stepIndex}: ${text}`;
        // A cut square of side 1 falls back to the rung-2 rule: its own
        // calculation "1 × 1" would state the answer.
        if (stepIndex === 1 && cut === 1) expect(text, where).not.toContain('1 × 1');
        else expect(text, where).toContain(`Phép tính của bước này: ${wants[stepIndex]} = ?`);
        if (step.kind === 'number')
          expect(evalExpr(wants[stepIndex] as string), where).toBe(step.answer);
        checked++;
      });
    }
    expect(checked).toBe(600);
  });
});
