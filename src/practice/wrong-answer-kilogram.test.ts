// What the game says after a wrong answer about a dial scale: it names the mistake the child most
// likely made and what to do next, and it holds no digit, so it can never state the answer.
import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import { itemForSkill } from './item-for-skill';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const SKILL = 'meas-kg-read';
const SEEDS = 200;

afterEach(() => setLanguage('vi'));

interface Asked {
  readonly item: GeoItem;
  readonly tier: SkillTier;
  readonly stepIndex: number;
  readonly kg: number;
  readonly max: number;
  /** The weight the story tells, if it tells one. */
  readonly told: number | undefined;
  readonly answer: number;
}

function* asked(): Generator<Asked> {
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = itemForSkill(SKILL, mulberry32(seed), tier) as GeoItem;
      if (item.scene.kind !== 'balance' || !item.scene.dial) throw new Error('no dial');
      const { kg, max } = item.scene.dial;
      const n = item.story.params?.n;
      const told = typeof n === 'number' ? n : undefined;
      for (const stepIndex of item.steps.keys()) {
        const answer = stepIndex === 0 ? kg : kg - (told ?? 0);
        yield { item, tier, stepIndex, kg, max, told, answer };
      }
    }
}

/** The explanation for answering `value` on this step; undefined when a choice does not offer it. */
function explain({ item, tier, stepIndex }: Asked, value: number) {
  const step = item.steps[stepIndex];
  let answer: StepAnswer = value;
  if (step?.kind === 'choice') {
    const option = step.options.find((o) => o.label.params?.n === value);
    if (!option) return undefined;
    answer = option.id;
  }
  return explainWrongAnswer({ skillId: SKILL, tier, item, stepIndex, answer, missNumber: 1 });
}

describe('wrong answers about a dial scale', () => {
  it('always get a sentence of their own, without a digit, in both languages', () => {
    const keys = new Set<string>();
    for (const question of asked()) {
      const { answer, max, told = 0, kg } = question;
      for (const value of [...Array(max + 1).keys(), kg + told, 99]) {
        if (value === answer) continue;
        const out = explain(question, value);
        if (out === undefined) continue;
        const where = `${question.item.story.key} step ${question.stepIndex}: ${value}`;
        expect(out, where).not.toBeNull();
        if (!out) continue;
        keys.add(out.key);
        for (const lang of ['vi', 'en'] as const) {
          setLanguage(lang);
          expect(twa(out.key, out.params), `${lang} ${where}`).not.toMatch(/\d|[{}]/);
        }
        setLanguage('vi');
      }
    }
    expect(keys.size).toBeGreaterThanOrEqual(8);
  });

  it('reading a printed number beside the needle: count the small ticks', () => {
    let checked = 0;
    for (const question of asked()) {
      const { stepIndex, kg, max } = question;
      if (stepIndex !== 0 || max === 10) continue;
      for (const value of [Math.floor(kg / 5) * 5, Math.ceil(kg / 5) * 5]) {
        const out = explain(question, value);
        if (!out) continue;
        checked++;
        expect(out.key).toBe('kgPrintedNumber');
      }
    }
    expect(checked).toBeGreaterThan(200);
    expect(twa('kgPrintedNumber')).toMatch(/vạch/);
  });

  it('one tick off: look at the tick again, in words that fit the dial', () => {
    for (const question of asked()) {
      const { stepIndex, kg, max } = question;
      if (stepIndex !== 0) continue;
      for (const value of [kg - 1, kg + 1]) {
        if ((max !== 10 && value % 5 === 0) || value > max) continue;
        const out = explain(question, value);
        if (out) expect(out.key).toBe(max === 10 ? 'kgNumberBeside' : 'kgOneTickOff');
      }
    }
  });

  it('a number past the end of the dial has no tick there: read it again', () => {
    let full = 0;
    for (const question of asked()) {
      if (question.stepIndex !== 0 || question.kg !== question.max) continue;
      full++;
      expect(explain(question, question.max + 1)?.key).toBe('kgReadAgain');
    }
    expect(full).toBeGreaterThan(0);
  });

  it('giving the reading back as the last answer: something still has to be taken away', () => {
    const told = new Map<string, string>();
    for (const question of asked()) {
      if (question.stepIndex !== 1) continue;
      const out = explain(question, question.kg);
      if (out) told.set(question.item.story.key, out.key);
    }
    expect(Object.fromEntries(told)).toEqual({
      kgCompare: 'kgReadOnlyMore',
      kgBasket: 'kgReadOnlyBasket',
      kgHoldPet: 'kgReadOnlyPet',
    });
    for (const key of ['kgReadOnlyMore', 'kgReadOnlyBasket', 'kgReadOnlyPet'] as const)
      expect(twa(key), key).toMatch(/trừ/);
  });

  it('adding instead of subtracting: says to subtract', () => {
    const told = new Map<string, string>();
    for (const question of asked()) {
      if (question.stepIndex !== 1) continue;
      const out = explain(question, question.kg + (question.told ?? 0));
      if (out) told.set(question.item.story.key, out.key);
    }
    expect(Object.fromEntries(told)).toEqual({
      kgCompare: 'kgAddedMore',
      kgBasket: 'kgAddedParts',
      kgHoldPet: 'kgAddedParts',
    });
    for (const key of ['kgAddedMore', 'kgAddedParts'] as const)
      expect(twa(key), key).toMatch(/trừ/);
  });

  it('copying the weight in the story is told apart from a wrong reading', () => {
    for (const question of asked()) {
      const { told, stepIndex, kg } = question;
      if (told === undefined) continue;
      const beside = [Math.floor(kg / 5) * 5, Math.ceil(kg / 5) * 5, kg - 1, kg + 1];
      if (stepIndex === 0 && beside.includes(told)) continue;
      const out = explain(question, told);
      if (out) expect(out.key).toBe(stepIndex === 0 ? 'kgToldNotRead' : 'kgToldAgain');
    }
  });

  it('a right answer is never explained', () => {
    for (const question of asked()) expect(explain(question, question.answer)).toBeNull();
  });
});
