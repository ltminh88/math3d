// Reading whole kilograms off a dial scale: the needle shows exactly what the reading step asks
// for, every weight is one the thing really has, and the dial suits the thing on it. The table of
// real weights is written by the words the child reads, not taken from the generator.
import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { setLanguage } from '../i18n/i18n';
import { skillsOfLesson } from '../learning/kntt-lesson-index';
import { plannableKeys } from '../learning/lesson-planner';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { STATION_OF } from '../levels/workshop/workshop-stations';
import { itemForSkill } from '../practice/item-for-skill';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { renderMeasurementPrompt } from './measurement-strings';

const SKILL = 'meas-kg-read';
const SEEDS = 300;
const TIERS: readonly SkillTier[] = [1, 2, 3];

/** What each thing really weighs, in kilograms. A name may go on ("chiếc va li đỏ"). */
const REAL_KG: Readonly<Record<string, readonly [lo: number, hi: number]>> = {
  'quả dưa hấu': [2, 5],
  'quả bí đỏ': [2, 6],
  'quả mít': [5, 12],
  'bao gạo': [5, 10],
  'con mèo': [3, 5],
  'con thỏ': [2, 4],
  'chiếc cặp sách': [2, 4],
  'con chó': [8, 20],
  'chiếc va li': [8, 20],
  'chiếc giỏ rỗng': [1, 2],
  'trái cây trong giỏ': [4, 16],
  'bạn nhỏ': [22, 35],
};

const draw = (seed: number, tier: SkillTier): GeoItem =>
  itemForSkill(SKILL, mulberry32(seed), tier) as GeoItem;

function eachItem(check: (item: GeoItem, where: string, tier: SkillTier) => void): void {
  for (const tier of TIERS)
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = draw(seed, tier);
      check(item, `tier ${tier} seed ${seed} ${item.story.key}`, tier);
    }
}

const nameOf = (item: string): string =>
  renderMeasurementPrompt({ key: 'nounOpt', params: { item } });

function balanceOf(item: GeoItem) {
  if (item.scene.kind !== 'balance' || !item.scene.dial) throw new Error('no dial in the picture');
  return { thing: item.scene.item, dial: item.scene.dial };
}

function optionsOf(step: ReasoningStep | undefined) {
  if (step?.kind !== 'choice') return [];
  return step.options.map((o) => ({ ...o, kg: Number(o.label.params?.n) }));
}

function answerOf(step: ReasoningStep | undefined): number {
  if (step?.kind === 'number') return step.answer;
  return optionsOf(step).find((o) => o.correct)?.kg ?? Number.NaN;
}

/** The weight the story tells (the lighter thing, the empty basket, the child alone). */
const toldKg = (item: GeoItem): number => Number(item.story.params?.n);

/** Every weight a question states or lets the child find, with the name of what has it. */
function weighings(item: GeoItem): readonly (readonly [name: string, kg: number])[] {
  const { thing, dial } = balanceOf(item);
  const told = toldKg(item);
  switch (item.story.key) {
    case 'kgCompare':
      return [
        [nameOf(thing), dial.kg],
        [nameOf(String(item.story.params?.y)), told],
      ];
    case 'kgBasket':
      return [
        ['chiếc giỏ rỗng', told],
        ['trái cây trong giỏ', dial.kg - told],
      ];
    case 'kgHoldPet':
      return [
        ['bạn nhỏ', told],
        [nameOf(String(item.story.params?.item)), dial.kg - told],
      ];
    default:
      return [[nameOf(thing), dial.kg]];
  }
}

afterEach(() => setLanguage('vi'));

describe('kilograms on a dial scale', () => {
  it('the needle shows the answer of the reading step', () => {
    eachItem((item, where) => {
      const { dial } = balanceOf(item);
      expect(answerOf(item.steps[0]), where).toBe(dial.kg);
      expect(dial.kg, where).toBeGreaterThan(0);
      expect(dial.kg, where).toBeLessThanOrEqual(dial.max);
      expect(item.unit, where).toBe('kg');
    });
  });

  it('the second step takes the weight in the story away from the reading', () => {
    let twoStep = 0;
    eachItem((item, where, tier) => {
      expect(item.steps.length, where).toBeLessThanOrEqual(2);
      if (tier === 1)
        expect(
          item.steps.map((s) => s.kind),
          where,
        ).toEqual(['number']);
      if (tier === 3) expect(item.steps, where).toHaveLength(2);
      if (item.steps.length < 2) return;
      twoStep++;
      const { dial } = balanceOf(item);
      const answer = answerOf(item.steps[1]);
      expect(answer, where).toBe(dial.kg - toldKg(item));
      // Copying a number that is already on the screen must never be right by luck.
      expect([dial.kg, toldKg(item)], where).not.toContain(answer);
      expect(answer, where).toBeGreaterThanOrEqual(2);
    });
    expect(twoStep).toBeGreaterThan(SEEDS);
  });

  it('asks about the thing in the picture, then about the one the story leaves open', () => {
    const stories = new Set<string>();
    eachItem((item, where) => {
      const { thing, dial } = balanceOf(item);
      const { key, params: told = {} } = item.story;
      const [first, second] = item.steps.map((step) => step.prompt.params ?? {});
      stories.add(key);
      if (key === 'kgBasket') {
        expect(nameOf(thing), where).toBe(`giỏ ${nameOf(String(told.fruit))}`);
        expect([first?.fruit, second?.fruit], where).toEqual([told.fruit, told.fruit]);
      } else if (key === 'kgHoldPet') {
        const pet = nameOf(String(told.item)).replace('con ', '');
        expect(nameOf(thing), where).toBe(`bạn nhỏ và ${pet}`);
        expect(first, where).toEqual({ name: told.name, item: told.item });
        expect(second, where).toEqual({ item: told.item });
      } else {
        expect(first, where).toEqual({ item: thing });
        if (key !== 'kgCompare') return;
        // "How much heavier" only makes sense for the heavier one, which stands on the scale.
        expect([told.x, second], where).toEqual([thing, { x: thing, y: told.y }]);
        expect(told.y, where).not.toBe(thing);
        expect(dial.kg, where).toBeGreaterThan(toldKg(item));
      }
    });
    expect(stories.size).toBe(7);
  });

  it('starts with a fully numbered dial, then the needle stands between two printed numbers', () => {
    eachItem((item, where, tier) => {
      const { dial } = balanceOf(item);
      if (tier === 1) expect(dial.max, where).toBe(10);
      else {
        expect([20, 40], where).toContain(dial.max);
        expect(dial.kg % 5, where).not.toBe(0);
        // A bigger dial only where the smaller one could not show the weight.
        if (dial.max === 40) expect(dial.kg, where).toBeGreaterThan(20);
      }
    });
  });

  it('weighs only what is real, and never shows a number above 100', () => {
    const seen = new Set<string>();
    eachItem((item, where) => {
      for (const [name, kg] of weighings(item)) {
        const real = Object.entries(REAL_KG).find(([thing]) => name.startsWith(thing));
        expect(real, `${where}: ${name}`).toBeDefined();
        if (!real) continue;
        const [thing, [lo, hi]] = real;
        seen.add(thing);
        expect(kg, `${where}: ${name}`).toBeGreaterThanOrEqual(lo);
        expect(kg, `${where}: ${name}`).toBeLessThanOrEqual(hi);
        if (thing === 'bao gạo') expect([5, 10], where).toContain(kg);
      }
      const numbers = JSON.stringify([item.story, item.steps, item.scene, item.work]).match(/\d+/g);
      for (const n of numbers ?? []) expect(Number(n), where).toBeLessThanOrEqual(100);
    });
    expect([...seen].sort()).toEqual(Object.keys(REAL_KG).sort());
  });

  it('asks in at least two ways at every tier, with plenty of different questions', () => {
    for (const tier of TIERS) {
      const forms = new Set<string>();
      const questions = new Set<string>();
      for (let seed = 0; seed < 1000; seed++) {
        const item = draw(seed, tier);
        forms.add([item.story.key, ...item.steps.map((s) => s.kind)].join('|'));
        questions.add(JSON.stringify([item.story, balanceOf(item).dial]));
      }
      expect(forms.size, `tier ${tier}`).toBeGreaterThanOrEqual(2);
      expect(questions.size, `tier ${tier}`).toBeGreaterThanOrEqual(60);
    }
  });

  it('offers the numbers a child would really pick, each named after its mistake', () => {
    const places = new Set<number>();
    let readings = 0;
    let differences = 0;
    eachItem((item, where) => {
      const { dial } = balanceOf(item);
      item.steps.forEach((step, i) => {
        const options = optionsOf(step);
        if (options.length === 0) return;
        const wrong = options.filter((o) => !o.correct);
        expect(new Set(options.map((o) => o.kg)).size, where).toBe(4);
        expect(
          options.filter((o) => o.correct),
          where,
        ).toHaveLength(1);
        for (const o of wrong) expect(o.kg, where).toBeGreaterThan(0);
        const tagOf = (kg: number) => wrong.find((o) => o.kg === kg)?.misconception;
        if (i === 0) {
          readings++;
          const beside = [Math.floor(dial.kg / 5) * 5, Math.ceil(dial.kg / 5) * 5];
          expect(
            wrong.map((o) => o.misconception),
            where,
          ).toContain('printed-number');
          for (const o of wrong) {
            expect(o.kg, where).toBeLessThanOrEqual(dial.max);
            expect(o.misconception === 'printed-number', where).toBe(beside.includes(o.kg));
          }
          const sorted = options.map((o) => o.kg).sort((a, b) => a - b);
          places.add(sorted.indexOf(dial.kg));
        } else {
          differences++;
          expect(tagOf(dial.kg), where).toBe('one-step-only');
          expect(tagOf(dial.kg + toldKg(item)), where).toBe('added-not-subtracted');
        }
      });
    });
    expect(readings).toBeGreaterThan(50);
    expect(differences).toBeGreaterThan(50);
    // No shortcut such as "never the biggest": the right reading stands anywhere in the row.
    expect([...places].sort()).toEqual([0, 1, 2, 3]);
  });

  it('reads as whole sentences in both languages', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      eachItem((item, where) => {
        const sentences = [item.story, ...item.steps.map((s) => s.prompt)].map(
          renderMeasurementPrompt,
        );
        const labels = [
          nameOf(balanceOf(item).thing),
          ...item.steps.flatMap((s) => optionsOf(s).map((o) => renderMeasurementPrompt(o.label))),
        ];
        for (const text of [...sentences, ...labels])
          expect(text, `${lang} ${where}`).not.toMatch(/[{}]|item_|\bi:|undefined|NaN| {2}/);
        for (const text of sentences) expect(text, `${lang} ${where}`).toMatch(/^\p{Lu}.*[.?]$/u);
      });
    }
  });

  it('belongs to lesson 7 and stays out of the workshop', () => {
    expect(skillsOfLesson(7)).toContain(`sk:${SKILL}`);
    expect(plannableKeys(7)).toContain(`sk:${SKILL}`);
    expect(Object.keys(STATION_OF)).not.toContain(SKILL);
  });
});
