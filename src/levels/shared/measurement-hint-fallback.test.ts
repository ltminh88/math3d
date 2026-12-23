import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { LENGTH_SKILLS, lengthItemForSkill } from '../../measurement/length-item-for-skill';
import {
  MEASUREMENT_SKILLS,
  measurementItemForSkill,
  workshopItemForSkill,
} from '../../measurement/measurement-item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { workshopHintText } from '../workshop/workshop-hint-text';
import { workshopHint } from '../workshop/workshop-hints';
import { reasoningHint } from './reasoning-round-hints';

const hs = workshopHintStrings(defineStrings);
const render = (ref: { key: string; params?: Record<string, string | number> }) =>
  hs(ref.key as never, ref.params);
/** The hint text the workshop level shows for a rung. */
const shownInWorkshop = (item: Parameters<typeof workshopHintText>[0], rung: number, i: number) =>
  workshopHintText(item, rung, i, render);

/** Standalone numbers in a line, thousands groups included. */
const numbersIn = (text: string): number[] =>
  (text.match(/[0-9]{1,3}(?:[ \u00A0\u2009\u202F,][0-9]{3})+|[0-9]+/g) ?? []).map((token) =>
    Number(token.replace(/[^0-9]/g, '')),
  );

afterEach(() => setLanguage('vi'));

describe('measurement hint that states the step answer', () => {
  it('falls back to the rule when the partial step is 1 × 1 (vi and en)', () => {
    const item = measurementItemForSkill('meas-area-rect', mulberry32(1), 3);
    // Step 1 asks the cut-off square's area; the partial step "Tính 1 × 1"
    // hands over its answer, so rung 3 repeats the rung 2 rule instead.
    expect(reasoningHint(item, 3, 1)).toBe(reasoningHint(item, 2, 1));
    expect(reasoningHint(item, 3, 1)).toBe(hs('h2AreaRect'));
    setLanguage('en');
    expect(reasoningHint(item, 3, 1)).toBe(reasoningHint(item, 2, 1));
    expect(reasoningHint(item, 3, 1)).not.toContain('1 × 1');
  });

  it('falls back to the rule when the thermometer mark step is the reading', () => {
    const item = measurementItemForSkill('meas-temperature', mulberry32(13), 1);
    // "Mỗi vạch nhỏ là 5 độ" and the reading to find is 5 degrees.
    expect(reasoningHint(item, 3, 0)).toBe(reasoningHint(item, 2, 0));
    expect(reasoningHint(item, 3, 0)).toBe(hs('h2Temp'));
  });

  it('falls back to the rule in the workshop too (vi and en)', () => {
    const item = workshopItemForSkill('meas-area-rect', mulberry32(0), 3);
    // The workshop shows the same ladder: "Tính 1 × 1 nhé." for a cut-off
    // square of area 1 hands over the step answer there as well.
    expect(shownInWorkshop(item, 3, 1)).toBe(shownInWorkshop(item, 2, 1));
    expect(shownInWorkshop(item, 3, 1)).toBe(hs('h2AreaRect'));
    setLanguage('en');
    expect(shownInWorkshop(item, 3, 1)).toBe(shownInWorkshop(item, 2, 1));
    expect(shownInWorkshop(item, 3, 1)).not.toContain('1 × 1');
  });

  it('asks mm to cm in tens in both languages, without stating 10', () => {
    const item = measurementItemForSkill('meas-mm-convert', mulberry32(43), 1);
    // "100 mm = ? cm" (answer 10): the partial step counts the tens, like
    // the English line, instead of naming 10 and falling back to a rule
    // that names it too.
    expect(reasoningHint(item, 3, 0)).toContain('mấy chục');
    expect(numbersIn(reasoningHint(item, 3, 0))).not.toContain(10);
    setLanguage('en');
    expect(reasoningHint(item, 3, 0)).toContain('How many tens');
    expect(numbersIn(reasoningHint(item, 3, 0))).not.toContain(10);
  });

  it('the fallback text does not state the step answer, bar the dm rule', () => {
    // The one accepted exception: askDmToCm falls back to the conversion
    // rule itself ("1 đề-xi-mét bằng 10 xăng-ti-mét"), which is the fact
    // the child has to remember, so it names 10 when the answer is 10.
    const exceptions = new Set(['askDmToCm']);
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let fallbacks = 0;
      let excepted = 0;
      for (const route of ['dialog', 'workshop'] as const)
        for (const id of [...MEASUREMENT_SKILLS, ...LENGTH_SKILLS])
          for (const tier of [1, 2, 3] as const)
            for (let seed = 0; seed < 300; seed++) {
              const item = LENGTH_SKILLS.includes(id)
                ? lengthItemForSkill(id, mulberry32(seed), tier)
                : route === 'dialog'
                  ? measurementItemForSkill(id, mulberry32(seed), tier)
                  : workshopItemForSkill(id, mulberry32(seed), tier);
              playableSteps(item).forEach((step, i) => {
                if (step.kind !== 'number' || !Number.isInteger(step.answer)) return;
                const partial = render(workshopHint(item, 3, i));
                if (!numbersIn(partial).includes(step.answer)) return;
                fallbacks++;
                const shown =
                  route === 'dialog' ? reasoningHint(item, 3, i) : shownInWorkshop(item, 3, i);
                const where = `${lang} ${route} ${id} t${tier} s${seed} step ${i} ${step.prompt.key}: ${shown}`;
                if (exceptions.has(step.prompt.key)) {
                  excepted++;
                  return;
                }
                expect(numbersIn(shown), where).not.toContain(step.answer);
              });
            }
      expect(fallbacks).toBeGreaterThan(0);
      expect(excepted).toBeGreaterThan(0);
    }
  });
});

describe('measurement choice hint that states the correct option', () => {
  it('falls back to the rule when the partial step names the side (vi and en)', () => {
    // A 16 cm wire bent into a square: the partial step "tính 16 : 4" names
    // 4, which is the correct option, so rung 3 repeats the rung 2 rule.
    // That rule itself names the divisor: the side is the perimeter
    // divided by 4, the fact the child has to remember.
    const dialog = measurementItemForSkill('meas-perimeter-square', mulberry32(8), 3);
    expect(reasoningHint(dialog, 3, 0)).toBe(reasoningHint(dialog, 2, 0));
    expect(reasoningHint(dialog, 3, 0)).toBe('Cạnh hình vuông bằng chu vi chia cho 4.');
    const workshop = workshopItemForSkill('meas-perimeter-square', mulberry32(8), 3);
    expect(shownInWorkshop(workshop, 3, 0)).toBe(shownInWorkshop(workshop, 2, 0));
    setLanguage('en');
    expect(reasoningHint(dialog, 3, 0)).toBe(reasoningHint(dialog, 2, 0));
    expect(reasoningHint(dialog, 3, 0)).toBe('The side of a square is the perimeter divided by 4.');
    expect(shownInWorkshop(workshop, 3, 0)).toBe(shownInWorkshop(workshop, 2, 0));
  });

  it('falls back in the workshop when the jug marks equal the water (vi and en)', () => {
    // "50 ml, 10 vạch" and the water to pick is 10 ml: the partial step
    // "Mỗi vạch là 50 : 10" names the correct option.
    const item = workshopItemForSkill('meas-ml', mulberry32(9), 2);
    expect(shownInWorkshop(item, 3, 1)).not.toBe(shownInWorkshop(item, 2, 1));
    expect(numbersIn(shownInWorkshop(item, 3, 1))).not.toContain(10);
    setLanguage('en');
    expect(shownInWorkshop(item, 3, 1)).not.toBe(shownInWorkshop(item, 2, 1));
    expect(numbersIn(shownInWorkshop(item, 3, 1))).not.toContain(10);
  });

  it('the shown choice hint never states the correct option number, bar the square-side rule', () => {
    // The one accepted exception: askSide falls back to the rule itself
    // ("Cạnh hình vuông bằng chu vi chia cho 4"), which names the divisor
    // the child has to remember, so it names 4 when the side to pick is 4.
    const exceptions = new Set(['askSide']);
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let fallbacks = 0;
      let kept = 0;
      let excepted = 0;
      for (const route of ['dialog', 'workshop'] as const)
        for (const id of [...MEASUREMENT_SKILLS, ...LENGTH_SKILLS])
          for (const tier of [1, 2, 3] as const)
            for (let seed = 0; seed < 300; seed++) {
              const item = LENGTH_SKILLS.includes(id)
                ? lengthItemForSkill(id, mulberry32(seed), tier)
                : route === 'dialog'
                  ? measurementItemForSkill(id, mulberry32(seed), tier)
                  : workshopItemForSkill(id, mulberry32(seed), tier);
              playableSteps(item).forEach((step, i) => {
                if (step.kind !== 'choice') return;
                const correct = step.options.find((o) => o.correct)?.label.params?.n;
                if (typeof correct !== 'number') return;
                const partial = render(workshopHint(item, 3, i));
                const shown =
                  route === 'dialog' ? reasoningHint(item, 3, i) : shownInWorkshop(item, 3, i);
                if (!numbersIn(partial).includes(correct)) {
                  kept++;
                  expect(shown).toBe(partial);
                  return;
                }
                fallbacks++;
                if (exceptions.has(step.prompt.key)) {
                  excepted++;
                  return;
                }
                const where = `${lang} ${route} ${id} t${tier} s${seed} step ${i} ${step.prompt.key}: ${shown}`;
                expect(numbersIn(shown), where).not.toContain(correct);
              });
            }
      expect(fallbacks).toBeGreaterThan(0);
      expect(kept).toBeGreaterThan(0);
      expect(excepted).toBeGreaterThan(0);
    }
  });
});
