// Stage 27 worked out again from its picture: the thing on the ruler, its length in whole
// centimetres, and the answer the words ask for. Ranges are written by hand, not imported.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { dialogRenderable } from '../../practice/item-for-skill';
import { answerText } from '../../ui/kit/step-answer-text';
import { renderGrade1Prompt } from '../grade1-words';
import { questionAloud } from '../question-aloud';
import { measureInCentimetres } from './measure-in-centimetres';

const RANGES: Readonly<Record<string, readonly [number, number]>> = {
  eraser: [3, 5],
  key: [4, 7],
  chalk: [4, 8],
  crayon: [6, 9],
  pencil: [7, 15],
  comb: [10, 15],
  toothbrush: [12, 15],
  ribbon: [2, 15],
};
const NAMES: Readonly<Record<string, string>> = {
  pencil: 'Bút chì',
  crayon: 'Bút sáp',
  eraser: 'Cục tẩy',
  chalk: 'Viên phấn',
  key: 'Chìa khóa',
  comb: 'Chiếc lược',
  toothbrush: 'Bàn chải',
  ribbon: 'Dải ruy băng',
};
const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 800 }, (_, i) => i + 1);
const everyItem = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: measureInCentimetres(mulberry32(seed), tier) })),
);

interface Drawn {
  readonly thing: string;
  readonly length: number;
  readonly colour: number;
}
const drawnOf = (item: (typeof everyItem)[number]['item']): readonly Drawn[] =>
  (item.scene as unknown as { objects: readonly Drawn[] }).objects;

afterEach(() => setLanguage('vi'));

describe('measuring in centimetres', () => {
  it('lays one thing on the ruler first, one or two later, each as long as it really is', () => {
    for (const { item, tier, seed } of everyItem) {
      const drawn = drawnOf(item);
      expect(item.scene?.kind, `tier ${tier} seed ${seed}`).toBe('g1-measure-cm');
      expect(drawn.length).toBeLessThanOrEqual(tier === 1 ? 1 : 2);
      expect(drawn.length).toBeGreaterThanOrEqual(1);
      for (const { thing, length } of drawn) {
        const range = RANGES[thing];
        expect(range, thing).toBeDefined();
        expect(length, `${thing} ${length}`).toBeGreaterThanOrEqual(range?.[0] ?? 99);
        expect(length).toBeLessThanOrEqual(range?.[1] ?? 0);
        expect(Number.isInteger(length)).toBe(true);
        expect(length).toBeGreaterThanOrEqual(2);
        expect(length).toBeLessThanOrEqual(15);
      }
    }
    for (const tier of [2, 3] as const)
      expect(
        everyItem.filter((i) => i.tier === tier && drawnOf(i.item).length === 2).length,
        `two rulers at tier ${tier}`,
      ).toBeGreaterThan(200);
  });

  it('types the length of the one thing, with its unit when the step settles', () => {
    const singles = everyItem.filter(({ item }) => drawnOf(item).length === 1);
    expect(singles.length).toBeGreaterThan(800);
    for (const { item } of singles) {
      const [drawn] = drawnOf(item);
      expect(item.story.key).toBe('howLongCm');
      expect(renderGrade1Prompt(item.story)).toBe(
        `${NAMES[drawn?.thing as string]} dài mấy xăng-ti-mét?`,
      );
      expect(item.steps).toMatchObject([{ kind: 'number', answer: drawn?.length, unit: 'cm' }]);
      const step = item.steps[0];
      if (!step) throw new Error('no step');
      expect(answerText(step, renderGrade1Prompt)).toBe(`${drawn?.length} cm`);
    }
    setLanguage('en');
    const rubber = singles.find(({ item }) => drawnOf(item)[0]?.thing === 'eraser');
    if (!rubber) throw new Error('no rubber');
    expect(renderGrade1Prompt(rubber.item.story)).toBe('How many centimetres long is the rubber?');
    const english = singles.map(({ item }) => renderGrade1Prompt(item.story)).join(' ');
    expect(english).not.toContain('eraser');
    expect(english).not.toContain('centimeters');
  });

  it('later asks which thing is 8 centimetres, one of them exactly', () => {
    const asked = everyItem.filter(({ item }) => item.story.key === 'whichEightCm');
    for (const tier of [2, 3] as const)
      expect(asked.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(80);
    expect(asked.filter((i) => i.tier === 1)).toEqual([]);
    for (const { item } of asked) {
      const drawn = drawnOf(item);
      expect(drawn.filter((d) => d.length === 8).length).toBe(1);
      expect(new Set(drawn.map((d) => d.thing)).size).toBe(2);
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('which eight chooses');
      expect(step.options.map((o) => renderGrade1Prompt(o.label))).toEqual(
        drawn.map((d) => NAMES[d.thing]),
      );
      const right = step.options.find((o) => o.correct);
      expect(right?.id).toBe(drawn.find((d) => d.length === 8)?.thing);
      expect(renderGrade1Prompt(item.story)).toBe('Vật nào dài 8 xăng-ti-mét?');
    }
  });

  it('later asks how much longer the pencil is than the rubber, with no borrowing', () => {
    const asked = everyItem.filter(({ item }) => item.story.key === 'pencilLongerThanEraser');
    for (const tier of [2, 3] as const)
      expect(asked.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(80);
    expect(asked.filter((i) => i.tier === 1)).toEqual([]);
    for (const { item } of asked) {
      const drawn = drawnOf(item);
      const pencil = drawn.find((d) => d.thing === 'pencil');
      const eraser = drawn.find((d) => d.thing === 'eraser');
      expect(pencil).toBeDefined();
      expect(eraser).toBeDefined();
      const [long, short] = [pencil?.length ?? 0, eraser?.length ?? 0];
      expect(long - short).toBeGreaterThanOrEqual(2);
      expect(long % 10, `${long} - ${short} borrows`).toBeGreaterThanOrEqual(short % 10);
      expect(item.steps).toMatchObject([{ kind: 'number', answer: long - short, unit: 'cm' }]);
      expect(renderGrade1Prompt(item.story)).toBe('Bút chì dài hơn cục tẩy mấy xăng-ti-mét?');
    }
  });

  it('remembers a question by the lengths its picture shows', () => {
    for (const { item } of everyItem) {
      const lengths = drawnOf(item)
        .map(({ length }) => length)
        .sort((a, b) => a - b);
      expect(item.numbers).toBe(`measure:${lengths.join('-')}`);
    }
  });

  it('meets 48 different questions at the first tier and 48 more above it', () => {
    const met = (tiers: readonly number[]): number =>
      new Set(
        everyItem
          .filter((i) => tiers.includes(i.tier))
          .slice(0, tiers.length * 200)
          .map(({ item }) => itemFingerprint(item)),
      ).size;
    expect(met([1])).toBeGreaterThanOrEqual(48);
    expect(met([2, 3])).toBeGreaterThanOrEqual(48);
    // Without colour, the first tier still holds every thing at every length it can be: 49.
    const plain = new Set(
      everyItem
        .filter((i) => i.tier === 1)
        .map(({ item }) => {
          const [drawn] = drawnOf(item);
          return `${drawn?.thing}:${drawn?.length}`;
        }),
    );
    expect(plain.size).toBe(49);
  });

  it('hints at reading the ruler, in the words agreed, and reads no answer aloud', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of everyItem) {
        expect(renderGrade1Prompt(item.story).length).toBeLessThanOrEqual(
          language === 'vi' ? 45 : 70,
        );
        for (const hint of item.hints.flat())
          expect(renderGrade1Prompt(hint).length).toBeLessThanOrEqual(79);
      }
    }
    setLanguage('vi');
    const plans = new Set(
      everyItem.map(({ item }) => renderGrade1Prompt(item.hints[0]?.[1] as never)),
    );
    expect(plans.has('Đầu trái ở vạch 0 rồi. Nhìn đầu phải chạm vạch nào nhé.')).toBe(true);
    for (const plan of plans)
      expect(plan.startsWith('Đầu trái ở vạch 0 rồi. Nhìn đầu phải chạm vạch nào nhé.')).toBe(true);
    const looks = new Set(
      everyItem.map(({ item }) => renderGrade1Prompt(item.hints[0]?.[0] as never)),
    );
    for (const look of looks) expect(look).not.toMatch(/\d/);
    setLanguage('en');
    const englishPlans = new Set(
      everyItem.map(({ item }) => renderGrade1Prompt(item.hints[0]?.[1] as never)),
    );
    expect(englishPlans.has('The left end is at 0. See which mark the right end touches.')).toBe(
      true,
    );
    setLanguage('vi');
    for (const { item } of everyItem.slice(0, 300)) {
      const aloud = questionAloud(item, 0);
      expect(aloud).toContain('xăng-ti-mét');
      const step = item.steps[0];
      if (step?.kind === 'number') expect(aloud).not.toMatch(new RegExp(`\\b${step.answer}\\b`));
    }
    for (const { item } of everyItem.slice(0, 200)) expect(dialogRenderable(item)).toBe(true);
  });
});
