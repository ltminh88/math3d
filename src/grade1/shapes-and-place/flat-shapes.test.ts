// The flat shapes a child picks by touching the drawing itself: one right shape among three
// different ones, a square never standing as a wrong rectangle, triangles and turned shapes in
// every posture, and above the first tier the same shapes named and found on real things.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { questionAloud } from '../question-aloud';
import {
  FLAT_SHAPE_KINDS,
  type FlatShapeKind,
  formById,
  formsOf,
  outlineOf,
  SHAPE_OBJECTS,
} from './flat-shape-forms';
import { pickTheShape } from './pick-the-shape';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const items = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: pickTheShape(mulberry32(seed), tier) })),
);
const optionsOf = (item: Grade1Item) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error(`${item.story.key} is no choice`);
  return step.options;
};
const askedKind = (item: Grade1Item): FlatShapeKind =>
  String(item.story.params?.shape).replace('k:shape', '').toLowerCase() as FlatShapeKind;
const kindOfDrawing = (drawing: string | undefined): FlatShapeKind =>
  formById(String(drawing).split(':')[0] ?? '').kind;
const sidesOf = (points: readonly (readonly [number, number])[]): number[] =>
  points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length] as readonly [number, number];
    return Math.hypot(nx - x, ny - y);
  });

afterEach(() => setLanguage('vi'));

describe('the forms of the four flat shapes', () => {
  it('draws every rectangle at least half as long again as it is wide', () => {
    for (const form of formsOf('rectangle')) {
      const sides = sidesOf(outlineOf(form).points ?? []);
      expect(Math.max(...sides) / Math.min(...sides), form.id).toBeGreaterThanOrEqual(1.5);
    }
  });

  it('draws every square with equal sides, some of them turned', () => {
    const turned = formsOf('square').filter((form) => (form.turn ?? 0) % 90 !== 0);
    expect(turned.length).toBeGreaterThanOrEqual(2);
    for (const form of formsOf('square')) {
      const sides = sidesOf(outlineOf(form).points ?? []);
      for (const side of sides) expect(side, form.id).toBeCloseTo(sides[0] as number, 5);
    }
  });

  it('stands some rectangles upright and points triangles every way', () => {
    const upright = formsOf('rectangle').some((form) => {
      const points = outlineOf(form).points ?? [];
      const wide = Math.max(...points.map(([x]) => x)) - Math.min(...points.map(([x]) => x));
      const tall = Math.max(...points.map(([, y]) => y)) - Math.min(...points.map(([, y]) => y));
      return tall > wide * 1.4;
    });
    expect(upright).toBe(true);
    const apexes = new Set(
      formsOf('triangle').map((form) => {
        const points = outlineOf(form).points ?? [];
        const [x, y] = points.reduce((top, p) => (p[1] < top[1] ? p : top));
        return `${Math.round(x / 40)},${Math.round(y / 40)}`;
      }),
    );
    expect(apexes.size).toBeGreaterThanOrEqual(4);
    expect(formsOf('triangle').length).toBeGreaterThanOrEqual(8);
  });

  it('keeps every form inside its box, big enough to see', () => {
    for (const kind of FLAT_SHAPE_KINDS)
      for (const form of formsOf(kind)) {
        const { points, radius } = outlineOf(form);
        if (radius !== undefined) {
          expect(radius, form.id).toBeGreaterThanOrEqual(38);
          expect(radius, form.id).toBeLessThanOrEqual(58);
          continue;
        }
        for (const [x, y] of points ?? []) {
          expect(x, form.id).toBeGreaterThanOrEqual(2);
          expect(x, form.id).toBeLessThanOrEqual(118);
          expect(y, form.id).toBeGreaterThanOrEqual(2);
          expect(y, form.id).toBeLessThanOrEqual(118);
        }
      }
  });
});

describe('picking the shape that is asked for', () => {
  const picking = items.filter(({ item }) => item.story.key === 'whichShape');

  it('asks it at every tier, with three drawn shapes of three kinds', () => {
    for (const tier of TIERS) expect(picking.some((one) => one.tier === tier)).toBe(true);
    for (const { item, tier, seed } of picking) {
      const options = optionsOf(item);
      expect(options, `${tier} ${seed}`).toHaveLength(3);
      for (const option of options) expect(option.drawing, `${tier} ${seed}`).toBeTruthy();
      const kinds = options.map((option) => kindOfDrawing(option.drawing));
      expect(new Set(kinds).size, `${tier} ${seed}`).toBe(3);
      const right = options.find((option) => option.correct);
      expect(kindOfDrawing(right?.drawing), `${tier} ${seed}`).toBe(askedKind(item));
    }
  });

  it('never puts a square among the answers to a rectangle', () => {
    for (const { item } of picking)
      if (askedKind(item) === 'rectangle')
        expect(optionsOf(item).map((o) => kindOfDrawing(o.drawing))).not.toContain('square');
  });

  it('names the shape on the done line, and the voice does not read the buttons', () => {
    for (const { item } of picking.slice(0, 60)) {
      const right = optionsOf(item).find((option) => option.correct);
      expect(renderGrade1Prompt(right?.label ?? { key: '' })).toMatch(/^Hình /);
      expect(questionAloud(item, 0)).toBe(`${renderGrade1Prompt(item.story)}`);
    }
  });

  it('never lets colour alone say which button is right', () => {
    const rightColours = new Set<string>();
    const wrongColours = new Set<string>();
    for (const { item } of picking)
      for (const option of optionsOf(item))
        (option.correct ? rightColours : wrongColours).add(
          String(option.drawing).split(':')[1] ?? '',
        );
    expect(rightColours.size).toBeGreaterThanOrEqual(4);
    for (const colour of rightColours) expect(wrongColours.has(colour)).toBe(true);
  });

  it('fills numbers with the form asked for, so a run does not ask it twice', () => {
    for (const { item } of items) expect(item.numbers).toBeTruthy();
    const forms = new Set(picking.map(({ item }) => item.numbers));
    expect(forms.size).toBeGreaterThanOrEqual(24);
  });
});

describe('naming the shape, and the shape of a real thing', () => {
  const naming = items.filter(({ item }) => item.story.key === 'whatShape');
  const things = items.filter(({ item }) => item.story.key === 'objectShape');

  it('keeps both for the higher tiers only', () => {
    expect(naming.length).toBeGreaterThan(50);
    expect(things.length).toBeGreaterThan(50);
    for (const { tier } of [...naming, ...things]) expect(tier).toBeGreaterThan(1);
  });

  it('shows one shape and asks its name among three names', () => {
    for (const { item } of naming) {
      expect(item.scene?.kind).toBe('g1-one-flat-shape');
      const scene = item.scene as { form: string };
      const right = optionsOf(item).find((option) => option.correct);
      expect(right?.label.key).toBe(
        `pick${formById(scene.form).kind.replace(/^./, (c) => c.toUpperCase())}`,
      );
      for (const option of optionsOf(item)) expect(option.drawing).toBeUndefined();
    }
  });

  it('asks the shape of things whose shape is plain, never a square thing as a rectangle', () => {
    expect(SHAPE_OBJECTS.length).toBeGreaterThanOrEqual(12);
    for (const { item } of things) {
      const scene = item.scene as { object: string };
      const thing = SHAPE_OBJECTS.find((one) => one.id === scene.object);
      expect(thing, scene.object).toBeDefined();
      const right = optionsOf(item).find((option) => option.correct);
      expect(right?.label.key).toBe(
        `pick${(thing?.shape ?? '').replace(/^./, (c) => c.toUpperCase())}`,
      );
      if (thing?.shape === 'rectangle')
        expect(optionsOf(item).map((o) => o.label.key)).not.toContain('pickSquare');
    }
  });

  it('never tells the name in a hint where the question has not said it', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of [...naming, ...things]) {
        const right = renderGrade1Prompt(
          optionsOf(item).find((o) => o.correct)?.label ?? { key: '' },
        ).toLowerCase();
        for (const hint of item.hints.flat())
          expect(renderGrade1Prompt(hint).toLowerCase()).not.toContain(right);
      }
    }
  });

  it('asks at least 48 different questions at the first tier and 48 more above it', () => {
    const met = (tiers: readonly number[]): number =>
      new Set(
        items
          .filter(({ tier }) => tiers.includes(tier))
          .slice(0, 200 * tiers.length)
          .map(({ item }) => itemFingerprint(item)),
      ).size;
    expect(met([1])).toBeGreaterThanOrEqual(48);
    expect(met([2, 3])).toBeGreaterThanOrEqual(48);
  });
});
