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
  leaf: [5, 12],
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
  leaf: 'Chiếc lá',
  key: 'Chìa khóa',
  comb: 'Chiếc lược',
  toothbrush: 'Bàn chải',
  ribbon: 'Ruy băng',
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

  it('later asks which thing has the length named, one of them exactly', () => {
    const asked = everyItem.filter(({ item }) => item.story.key === 'whichThingIsCm');
    for (const tier of [2, 3] as const)
      expect(asked.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(80);
    expect(asked.filter((i) => i.tier === 1)).toEqual([]);
    for (const { item } of asked) {
      const drawn = drawnOf(item);
      const words = renderGrade1Prompt(item.story);
      const named = Number(/dài (\d+) xăng/.exec(words)?.[1]);
      expect(named, words).toBeGreaterThanOrEqual(3);
      expect(drawn.filter((d) => d.length === named).length).toBe(1);
      expect(new Set(drawn.map((d) => d.thing)).size).toBe(2);
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('which thing chooses');
      expect(step.options.map((o) => renderGrade1Prompt(o.label))).toEqual(
        drawn.map((d) => NAMES[d.thing]),
      );
      const right = step.options.find((o) => o.correct);
      expect(right?.id).toBe(drawn.find((d) => d.length === named)?.thing);
    }
  });

  it('later asks how much longer one thing is than another, with no borrowing', () => {
    const asked = everyItem.filter(({ item }) => item.story.key === 'howMuchLongerCm');
    for (const tier of [2, 3] as const)
      expect(asked.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(80);
    expect(asked.filter((i) => i.tier === 1)).toEqual([]);
    const THAN: Readonly<Record<string, string>> = {
      pencil: 'bút chì',
      crayon: 'bút sáp',
      eraser: 'cục tẩy',
      leaf: 'chiếc lá',
      key: 'chìa khóa',
      comb: 'chiếc lược',
      toothbrush: 'bàn chải',
      ribbon: 'ruy băng',
    };
    for (const { item } of asked) {
      const drawn = drawnOf(item);
      const [long, short] = [...drawn].sort((a, b) => b.length - a.length) as [
        (typeof drawn)[number],
        (typeof drawn)[number],
      ];
      expect(long.length - short.length).toBeGreaterThanOrEqual(2);
      expect(long.length % 10, `${long.length} - ${short.length} borrows`).toBeGreaterThanOrEqual(
        short.length % 10,
      );
      expect(item.steps).toMatchObject([
        { kind: 'number', answer: long.length - short.length, unit: 'cm' },
      ]);
      expect(renderGrade1Prompt(item.story)).toBe(
        `${NAMES[long.thing]} dài hơn ${THAN[short.thing]} mấy xăng-ti-mét?`,
      );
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
    // Without colour, the first tier still holds every thing at every length it can be: 52.
    const plain = new Set(
      everyItem
        .filter((i) => i.tier === 1)
        .map(({ item }) => {
          const [drawn] = drawnOf(item);
          return `${drawn?.thing}:${drawn?.length}`;
        }),
    );
    expect(plain.size).toBe(52);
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
    expect([...plans].sort()).toEqual([
      'Đầu trái ở vạch 0 rồi. Nhìn đầu phải chạm vạch nào nhé.',
      'Đọc số ở đầu phải của mỗi vật, rồi lấy số lớn trừ số bé nhé.',
    ]);
    const looks = new Set(
      everyItem.map(({ item }) => renderGrade1Prompt(item.hints[0]?.[0] as never)),
    );
    for (const look of looks) expect(look).not.toMatch(/\d/);
    setLanguage('en');
    const englishPlans = new Set(
      everyItem.map(({ item }) => renderGrade1Prompt(item.hints[0]?.[1] as never)),
    );
    expect([...englishPlans].sort()).toEqual([
      'Read the number at the right end of each thing, then subtract.',
      'The left end is at 0. See which mark the right end touches.',
    ]);
    setLanguage('vi');
    for (const { item } of everyItem.slice(0, 300)) {
      const aloud = questionAloud(item, 0);
      expect(aloud).toContain('xăng-ti-mét');
      const step = item.steps[0];
      if (step?.kind === 'number') expect(aloud).not.toMatch(new RegExp(`\\b${step.answer}\\b`));
    }
    for (const { item } of everyItem.slice(0, 200)) expect(dialogRenderable(item)).toBe(true);
  });

  it('over 400 later questions asks many lengths, many pairs, no difference too often', () => {
    const later = Array.from({ length: 1200 }, (_, i) =>
      measureInCentimetres(mulberry32(i + 1), 2),
    );
    const which = later.filter((item) => item.story.key === 'whichThingIsCm');
    const lengths = new Set(
      which.map((item) => Number(/dài (\d+) xăng/.exec(renderGrade1Prompt(item.story))?.[1])),
    );
    expect(lengths.size).toBeGreaterThanOrEqual(8);
    const longer = later.filter((item) => item.story.key === 'howMuchLongerCm');
    const pairs = new Set(
      longer.map((item) => {
        const drawn = [...drawnOf(item)].sort((a, b) => b.length - a.length);
        return `${drawn[0]?.thing}>${drawn[1]?.thing}`;
      }),
    );
    expect(pairs.size).toBeGreaterThanOrEqual(20);
    const differences = longer.map((item) => {
      const step = item.steps[0];
      return step?.kind === 'number' ? step.answer : 0;
    });
    for (const difference of new Set(differences))
      expect(
        differences.filter((d) => d === difference).length / differences.length,
        `difference ${difference}`,
      ).toBeLessThanOrEqual(0.25);
    for (const item of longer) {
      const drawn = [...drawnOf(item)].sort((a, b) => b.length - a.length);
      const [long, short] = [drawn[0]?.length ?? 0, drawn[1]?.length ?? 0];
      expect(long % 10, `${long} - ${short} borrows`).toBeGreaterThanOrEqual(short % 10);
    }
  });
});
