// The cube and the cuboid a child picks by touching the drawing itself, and finds on real
// things. A cube is a cuboid too, so no cube ever stands as a wrong cuboid; a cuboid may stand
// beside a cube. The wrong things are a ball, a can and a party hat, and no thing's name
// carries the name of the solid it is shaped like.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { questionAloud } from '../question-aloud';
import { pickTheSolid } from './pick-the-solid';
import { solidThingKey } from './shape-names';
import { SOLID_FORMS, SOLID_OBJECTS, solidFormById } from './solid-forms';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const items = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: pickTheSolid(mulberry32(seed), tier) })),
);
const optionsOf = (item: Grade1Item) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error(`${item.story.key} is no choice`);
  return step.options;
};
/** The solid the question is about, whichever way it is asked. */
function askedSolid(item: Grade1Item): 'cube' | 'box' {
  const named = String(item.story.params?.solid ?? '');
  if (named) return named.endsWith('Cube') ? 'cube' : 'box';
  if (item.scene?.kind !== 'g1-solid-object') throw new Error('no solid named or shown');
  const object = SOLID_OBJECTS.find((one) => one.id === (item.scene as { object: string }).object);
  if (!object || (object.solid !== 'cube' && object.solid !== 'box'))
    throw new Error('the thing shown is no cube or cuboid');
  return object.solid;
}
/** The kind of solid one drawn button shows: a form, or a real thing. */
function kindOfDrawing(drawing: string | undefined, id = ''): string {
  if (!drawing) return id;
  const drawn = String(drawing);
  if (drawn.startsWith('object-'))
    return SOLID_OBJECTS.find((one) => one.id === drawn.slice('object-'.length))?.solid ?? '?';
  return solidFormById(drawn).kind;
}

afterEach(() => setLanguage('vi'));

describe('the forms of the solids', () => {
  it('draws every cuboid at least half as long again as it is wide, or as tall', () => {
    const boxes = SOLID_FORMS.filter((form) => form.kind === 'box');
    expect(boxes.length).toBeGreaterThanOrEqual(12);
    for (const form of boxes)
      expect(Math.max(form.w, form.h) / Math.min(form.w, form.h), form.id).toBeGreaterThanOrEqual(
        1.5,
      );
    expect(boxes.some((form) => form.h > form.w)).toBe(true);
    expect(boxes.some((form) => form.w > form.h)).toBe(true);
  });

  it('draws every cube with equal front edges, in more than one size and view', () => {
    const cubes = SOLID_FORMS.filter((form) => form.kind === 'cube');
    expect(cubes.length).toBeGreaterThanOrEqual(12);
    for (const form of cubes) expect(form.w, form.id).toBe(form.h);
    expect(new Set(cubes.map((form) => form.w)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(cubes.map((form) => Math.sign(form.depth))).size).toBe(2);
  });

  it('keeps every form inside its box of 120, big enough to see', () => {
    for (const form of SOLID_FORMS) {
      expect(form.w + Math.abs(form.depth), form.id).toBeLessThanOrEqual(112);
      expect(form.h + Math.abs(form.depth) * 0.7, form.id).toBeLessThanOrEqual(112);
      expect(Math.min(form.w, form.h), form.id).toBeGreaterThanOrEqual(34);
    }
  });
});

describe('the real things', () => {
  it('has things of both solids and round things to be wrong with', () => {
    for (const solid of ['cube', 'box'] as const)
      expect(SOLID_OBJECTS.filter((one) => one.solid === solid).length).toBeGreaterThanOrEqual(6);
    for (const solid of ['ball', 'can', 'hat'] as const)
      expect(SOLID_OBJECTS.filter((one) => one.solid === solid).length).toBeGreaterThanOrEqual(1);
    // Enough round things that the same three are not the wrong answers every time.
    expect(
      SOLID_OBJECTS.filter((one) => one.solid !== 'cube' && one.solid !== 'box').length,
    ).toBeGreaterThanOrEqual(6);
  });

  it.each(['vi', 'en'] as const)('names no thing with the solid it is shaped like (%s)', (lang) => {
    setLanguage(lang);
    const solidNames = ['solidCube', 'solidBox'].map((key) =>
      renderGrade1Prompt({ key }).toLowerCase(),
    );
    for (const object of SOLID_OBJECTS) {
      const name = renderGrade1Prompt({ key: solidThingKey(object.id) }).toLowerCase();
      for (const solid of solidNames) expect(name, object.id).not.toContain(solid);
      if (lang === 'en') expect(name, object.id).not.toMatch(/\b(cube|cuboid)\b/);
    }
  });
});

describe('picking the solid', () => {
  it('never stands a drawn cube as a wrong cuboid, and sometimes a cuboid beside a cube', () => {
    let cuboidBesideCube = 0;
    for (const { item, tier, seed } of items) {
      const asked = askedSolid(item);
      const kinds = optionsOf(item).map((option) => kindOfDrawing(option.drawing, option.id));
      // Naming a cuboid thing in words offers the cube as a wrong name; a drawn cube never
      // stands as a wrong cuboid, and a cube thing is never offered the cuboid's name.
      if (asked === 'box' && item.story.key !== 'thingSolidForm')
        expect(kinds, `tier ${tier} seed ${seed}`).not.toContain('cube');
      if (asked === 'cube' && item.story.key === 'thingSolidForm')
        expect(kinds, `tier ${tier} seed ${seed}`).not.toContain('box');
      if (asked === 'cube' && kinds.includes('box')) cuboidBesideCube++;
      expect(
        kinds.filter((kind) => kind === asked),
        `tier ${tier} seed ${seed}`,
      ).toHaveLength(1);
    }
    expect(cuboidBesideCube).toBeGreaterThan(50);
  });

  it('draws three buttons and writes no words on them, the answer not always in the middle', () => {
    let middle = 0;
    for (const { item } of items) {
      const options = optionsOf(item);
      expect(options).toHaveLength(3);
      // Naming the solid of a thing drawn large is answered in words, so the thing keeps its room.
      if (!item.scene) for (const option of options) expect(option.drawing).toBeTruthy();
      if (options[1]?.correct) middle++;
    }
    expect(middle / items.length).toBeLessThan(0.5);
    expect(middle / items.length).toBeGreaterThan(0.2);
  });

  it('asks in one short sentence, with hints that never name the answer unasked', () => {
    for (const { item, tier, seed } of items) {
      expect(
        renderGrade1Prompt(item.story).length,
        `tier ${tier} seed ${seed}`,
      ).toBeLessThanOrEqual(45);
      const [look, plan] = item.hints[0] ?? [];
      for (const hint of [look, plan])
        expect(renderGrade1Prompt(hint as never).length).toBeLessThanOrEqual(79);
      // Where the story has not named the solid, neither hint may name it either.
      if (!item.story.params?.solid) {
        const answer = renderGrade1Prompt({
          key: askedSolid(item) === 'cube' ? 'solidCube' : 'solidBox',
        });
        expect(renderGrade1Prompt(plan as never)).not.toContain(answer);
      }
    }
  });

  it('does not read the drawn buttons aloud', () => {
    for (const { item } of items.slice(0, 60)) {
      const spoken = questionAloud(item, 0);
      for (const option of optionsOf(item))
        if (!item.story.params?.solid && option.drawing)
          expect(spoken).not.toContain(renderGrade1Prompt(option.label));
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
