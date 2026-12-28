// Stage 26 worked out again from its picture: the lengths drawn, the words asked, and the one
// button those two make right. The ranges and ratios here are written by hand, not imported.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { dialogRenderable } from '../../practice/item-for-skill';
import { renderGrade1Prompt } from '../grade1-words';
import { questionAloud } from '../question-aloud';
import { longerShorter } from './longer-shorter';

const RANGES: Readonly<Record<string, readonly [number, number]>> = {
  pencil: [7, 15],
  crayon: [6, 9],
  eraser: [3, 5],
  leaf: [5, 12],
  key: [4, 7],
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
  SEEDS.map((seed) => ({ tier, seed, item: longerShorter(mulberry32(seed), tier) })),
);

interface Drawn {
  readonly thing: string;
  readonly length: number;
  readonly colour: number;
  readonly build?: string;
}
const drawnOf = (item: (typeof everyItem)[number]['item']): readonly Drawn[] =>
  (item.scene as unknown as { objects: readonly Drawn[] }).objects;
const optionsOf = (item: (typeof everyItem)[number]['item']) => {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error('stage 26 chooses');
  return step.options;
};

afterEach(() => setLanguage('vi'));

describe('longer and shorter', () => {
  it('draws two things first, two or three later, each as long as such a thing is', () => {
    for (const { item, tier, seed } of everyItem) {
      const drawn = drawnOf(item);
      expect(item.scene?.kind, `tier ${tier} seed ${seed}`).toBe('g1-lengths-compare');
      expect(drawn.length, `tier ${tier} seed ${seed}`).toBeGreaterThanOrEqual(2);
      expect(drawn.length).toBeLessThanOrEqual(tier === 1 ? 2 : 3);
      for (const { thing, length } of drawn) {
        const range = RANGES[thing];
        expect(range, thing).toBeDefined();
        expect(length, `${thing} ${length}`).toBeGreaterThanOrEqual(range?.[0] ?? 99);
        expect(length).toBeLessThanOrEqual(range?.[1] ?? 0);
        expect(Number.isInteger(length)).toBe(true);
      }
      // An eraser is never longer than a comb or a toothbrush, and the like.
      const eraser = drawn.find(({ thing }) => thing === 'eraser');
      const long = drawn.find(({ thing }) => thing === 'comb' || thing === 'toothbrush');
      if (eraser && long) expect(eraser.length).toBeLessThan(long.length);
    }
    for (const tier of [2, 3] as const)
      expect(
        everyItem.filter((i) => i.tier === tier && drawnOf(i.item).length === 3).length,
        `three things at tier ${tier}`,
      ).toBeGreaterThan(200);
  });

  it('makes the right button the one the lengths and the words name', () => {
    for (const { item, tier, seed } of everyItem) {
      const drawn = drawnOf(item);
      const lengths = drawn.map(({ length }) => length);
      const key = item.story.key;
      const at = (length: number): number => lengths.indexOf(length);
      let right: number | 'equal';
      if (key.endsWith('Longer') || key.endsWith('Longest'))
        right = lengths.every((l) => l === lengths[0]) ? 'equal' : at(Math.max(...lengths));
      else if (key.endsWith('Shorter') || key.endsWith('Shortest'))
        right = lengths.every((l) => l === lengths[0]) ? 'equal' : at(Math.min(...lengths));
      else if (key.endsWith('EqualToFirst')) {
        const equals = lengths.slice(1).filter((l) => l === lengths[0]);
        expect(equals.length, `tier ${tier} seed ${seed}`).toBe(1);
        right = lengths.findIndex((l, i) => i > 0 && l === lengths[0]);
      } else throw new Error(`unknown question ${key}`);
      const options = optionsOf(item);
      expect(options.filter((o) => o.correct).length).toBe(1);
      const correct = options.find((o) => o.correct);
      const wantId = right === 'equal' ? 'equal' : 'ABC'[right];
      // A button names its thing; same-kind things are told apart by their letter.
      if (right !== 'equal' && new Set(drawn.map((d) => d.thing)).size === drawn.length)
        expect(correct?.id, `tier ${tier} seed ${seed}`).toBe(drawn[right]?.thing);
      else expect(correct?.id, `tier ${tier} seed ${seed}`).toBe(wantId);
    }
  });

  it('names same-kind things by letter on the buttons, other things by their name', () => {
    for (const { item } of everyItem) {
      const drawn = drawnOf(item);
      const labels = optionsOf(item).map((o) => renderGrade1Prompt(o.label));
      const sameKind = new Set(drawn.map((d) => d.thing)).size < drawn.length;
      const equalToFirst = item.story.key.endsWith('EqualToFirst');
      const named = equalToFirst ? drawn.slice(1) : drawn;
      const want = named.map((d, i) =>
        sameKind ? `${NAMES[d.thing]} ${'ABC'[equalToFirst ? i + 1 : i]}` : NAMES[d.thing],
      );
      if (drawn.length === 2) want.push('Bằng nhau');
      expect(labels).toEqual(want);
    }
    setLanguage('en');
    const english = everyItem
      .flatMap(({ item }) => optionsOf(item).map((o) => renderGrade1Prompt(o.label)))
      .join(' ');
    expect(english).toContain('Rubber');
    expect(english).not.toContain('Eraser');
  });

  it('keeps unequal lengths clearly apart: a quarter first, then an eighth or so', () => {
    for (const { item, tier, seed } of everyItem) {
      const lengths = [...drawnOf(item).map(({ length }) => length)].sort((a, b) => a - b);
      const least = tier === 1 ? 1.25 : 1.12;
      for (let i = 1; i < lengths.length; i++) {
        const [short, long] = [lengths[i - 1] as number, lengths[i] as number];
        if (short === long) continue;
        expect(long / short, `tier ${tier} seed ${seed} ${lengths}`).toBeGreaterThanOrEqual(least);
        // One whole centimetre at the least, which is over 12 px on the smallest screen.
        expect(long - short).toBeGreaterThanOrEqual(1);
      }
      if (item.story.key.endsWith('Longest') || item.story.key.endsWith('Shortest'))
        expect(new Set(lengths).size, 'one longest, one shortest').toBe(lengths.length);
    }
  });

  it('asks longer, shorter and equal first; longest, shortest and equal to A later', () => {
    const keys = (tier: number): Set<string> =>
      new Set(everyItem.filter((i) => i.tier === tier).map(({ item }) => item.story.key));
    const first = keys(1);
    expect([...first].some((k) => k.endsWith('Longer'))).toBe(true);
    expect([...first].some((k) => k.endsWith('Shorter'))).toBe(true);
    const equalFirst = everyItem.filter(
      ({ item, tier }) =>
        tier === 1 && drawnOf(item).every((d) => d.length === drawnOf(item)[0]?.length),
    );
    expect(equalFirst.length).toBeGreaterThan(80);
    const equalSame = equalFirst.filter(
      ({ item }) => new Set(drawnOf(item).map((d) => d.thing)).size === 1,
    );
    expect(equalSame.length, 'equal, same kind').toBeGreaterThan(40);
    expect(equalFirst.length - equalSame.length, 'equal, other kinds').toBeGreaterThan(40);
    for (const tier of [2, 3] as const) {
      const later = keys(tier);
      expect([...later].some((k) => k.endsWith('Longest'))).toBe(true);
      expect([...later].some((k) => k.endsWith('Shortest'))).toBe(true);
      expect([...later].some((k) => k.endsWith('EqualToFirst'))).toBe(true);
    }
  });

  it('lays thick against thin later, never first, and thick says nothing about long', () => {
    const traps = everyItem.filter(({ item }) =>
      drawnOf(item).some(({ build }) => build === 'thick'),
    );
    expect(traps.filter(({ tier }) => tier === 1)).toEqual([]);
    for (const tier of [2, 3] as const)
      expect(traps.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(40);
    let equal = 0;
    let thickShorter = 0;
    let unequal = 0;
    for (const { item } of traps) {
      const drawn = drawnOf(item);
      const thick = drawn.find(({ build }) => build === 'thick');
      const thin = drawn.find(({ build }) => build === 'thin');
      expect(thin, 'a thin one beside the thick one').toBeDefined();
      if (!thick || !thin) continue;
      if (thick.length === thin.length) equal++;
      else {
        unequal++;
        if (thick.length < thin.length) thickShorter++;
      }
    }
    expect(equal / traps.length).toBeGreaterThanOrEqual(0.2);
    expect(equal / traps.length).toBeLessThanOrEqual(0.45);
    expect(thickShorter / unequal).toBeLessThanOrEqual(0.75);
  });

  it('never lets colour be the only cue: one colour serves for all, often', () => {
    const oneColour = everyItem.filter(({ item }) => {
      const colours = drawnOf(item).map(({ colour }) => colour);
      return colours.every((c) => c === colours[0]);
    });
    expect(oneColour.length).toBeGreaterThan(600);
    // The right thing wears every colour about as often: colour says nothing.
    const rightColours = everyItem.flatMap(({ item }) => {
      const drawn = drawnOf(item);
      const correct = optionsOf(item).find((o) => o.correct);
      const at = drawn.findIndex((d, i) => correct?.id === d.thing || correct?.id === 'ABC'[i]);
      return at >= 0 ? [drawn[at]?.colour] : [];
    });
    for (let colour = 0; colour < 4; colour++) {
      const share = rightColours.filter((c) => c === colour).length / rightColours.length;
      expect(share, `colour ${colour}`).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.35);
    }
  });

  it('remembers a question by the lengths its picture shows', () => {
    for (const { item } of everyItem) {
      const lengths = drawnOf(item)
        .map(({ length }) => length)
        .sort((a, b) => a - b);
      expect(item.numbers).toBe(`lengths:${lengths.join('-')}`);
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
  });

  it('asks in one short sentence, hints at the left ends, and reads no answer aloud', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of everyItem) {
        expect(renderGrade1Prompt(item.story).length).toBeLessThanOrEqual(45);
        for (const hint of item.hints.flat()) {
          const words = renderGrade1Prompt(hint);
          expect(words.length).toBeLessThanOrEqual(79);
          expect(words).not.toMatch(/\d/);
        }
      }
    }
    setLanguage('vi');
    for (const { item } of everyItem.slice(0, 300)) {
      const aloud = questionAloud(item, 0);
      expect(aloud).toContain(renderGrade1Prompt(item.story));
      for (const option of optionsOf(item))
        expect(aloud).toContain(renderGrade1Prompt(option.label));
    }
    const hints = new Set(
      everyItem.flatMap(({ item }) => item.hints.flat().map((h) => renderGrade1Prompt(h))),
    );
    expect([...hints].sort()).toEqual([
      'Nhìn đầu bên trái của mỗi vật nhé.',
      'Đầu trái thẳng hàng rồi. So đầu bên phải của mỗi vật nhé.',
      'Đầu trái thẳng hàng rồi. Tìm hai đầu phải ngang nhau nhé.',
    ]);
    setLanguage('en');
    const englishHints = new Set(
      everyItem.flatMap(({ item }) => item.hints.flat().map((h) => renderGrade1Prompt(h))),
    );
    expect([...englishHints].sort()).toEqual([
      'Look at the left end of each thing.',
      'The left ends line up. Compare the right ends.',
      'The left ends line up. Find two right ends that stop together.',
    ]);
    // The practice box can draw every one of these questions too.
    for (const { item } of everyItem.slice(0, 200)) expect(dialogRenderable(item)).toBe(true);
  });
});
