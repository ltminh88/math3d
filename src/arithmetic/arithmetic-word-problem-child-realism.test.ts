// What a named child holds in an arithmetic word problem: no live animal, and no more of
// a thing than a child of 6–8 carries — 40 small things, books or flowers, 20 big fruit,
// 10 cakes, 10 balls — counting every amount the child has at any point of the story.
// Flowers and books go in a vase or on a shelf, never in a box, a bag or a row; a plate
// holds at most 10 things and a box fewer big fruit than a crate. Every expectation is
// written by hand. Seeds 0–1999 × tiers 1–3.
import { describe, expect, it } from 'vitest';
import { mulberry32, type Rng } from '../learning/seeded-rng';
import type { PracticeItem } from '../practice/practice-scene';
import { ADD_SUB_FORMAT_GENERATORS } from './add-sub-format-generators';
import { ownerFor } from './add-sub-story-contexts';
import {
  inLanguage,
  isChildStory,
  nounOf,
  num,
  numbersOf,
  STORY_SKILLS,
  sweep,
  textsOf,
  whereOf,
  withKeys,
} from './arithmetic-realism-sweep-test-helpers';

/** The most of each thing one child holds. A noun missing here (an animal) has no cap. */
const CHILD_CAP: Readonly<Record<string, number>> = {
  'i:marble': 40,
  'i:candy': 40,
  'i:pencil': 40,
  'i:eraser': 40,
  'i:crayon': 40,
  'i:notebook': 40,
  'i:pen': 40,
  'i:book': 40,
  'i:story': 40,
  'i:flower': 40,
  'i:apple': 20,
  'i:orange': 20,
  'i:mango': 20,
  'i:banana': 20,
  'i:cake': 10,
  'i:ball': 10,
};

const BIG_FRUIT = ['i:apple', 'i:orange', 'i:mango', 'i:banana'];

/** The skills whose stories often belong to a named child, and the least such stories. */
const CHILD_SKILLS: Readonly<Record<string, number>> = {
  'mul-2d-1d-wp': 500,
  'div-2d-1d-wp': 3000,
};

/** Fails unless a named child may hold every number of `item`. */
function expectWithinChildCap(item: PracticeItem): void {
  const cap = CHILD_CAP[nounOf(item)];
  expect(cap, `${whereOf(item)}: no child owns ${nounOf(item)}`).toBeDefined();
  const held = Math.max(...numbersOf(item));
  expect(held, `${whereOf(item)}: holds ${held}`).toBeLessThanOrEqual(cap ?? 0);
}

/** An Rng that cycles the given draws forever. */
const scriptedRng = (draws: readonly number[]): Rng => {
  let i = 0;
  return () => draws[i++ % draws.length] as number;
};

describe('arithmetic word problems: what one child holds', () => {
  it('no story names a live animal', () => {
    for (const id of STORY_SKILLS)
      for (const item of sweep(id)) {
        expect(['i:chicken', 'i:fish'], whereOf(item)).not.toContain(nounOf(item));
        expect(textsOf(item).join(' '), whereOf(item)).not.toMatch(/con gà|con cá/);
        const en = inLanguage('en', () => textsOf(item).join(' '));
        expect(en, whereOf(item)).not.toMatch(/chicken|fish/i);
      }
  });

  for (const [id, least] of Object.entries(CHILD_SKILLS))
    it(`${id}: a named child never holds more of a thing than a child carries`, () => {
      const stories = sweep(id).filter(isChildStory);
      for (const item of stories) expectWithinChildCap(item);
      expect(stories.length, `${id} child stories`).toBeGreaterThan(least);
    });

  // The add/sub skills almost never draw numbers small enough for a child, so the
  // owner pick is checked for every story size a child may own.
  it('an add/sub story small enough for a named child gives the child only what a child holds', () => {
    for (let max = 1; max <= 40; max++)
      for (let seed = 0; seed < 100; seed++) {
        const { ctx, name, item } = ownerFor(mulberry32(seed), { max, holding: 1 });
        const where = `seed ${seed}: ${name} holds ${max} ${item}`;
        expect(ctx, where).toBeNull();
        expect(CHILD_CAP[item], where).toBeDefined();
        expect(max, where).toBeLessThanOrEqual(CHILD_CAP[item] ?? 0);
      }
  });

  // name, noun, branch (≥ 0.5: unknown total), then 20 equal ladder pairs of [10, 10]: the
  // fallback story has 10 and buys 11 more, 21 in all — a named child's bar model. Each
  // run draws a different noun first.
  it('add-sub-bar-model-wp: a bar model small enough for a named child keeps to what a child holds', () => {
    const generate = ADD_SUB_FORMAT_GENERATORS['add-sub-bar-model-wp'];
    if (!generate) throw new Error('no generator for add-sub-bar-model-wp');
    for (let k = 0; k < 32; k++) {
      const draws = [0.1, k / 32, 0.9];
      for (let t = 0; t < 20; t++) draws.push(0, 0);
      const item = generate(scriptedRng(draws), 1) as PracticeItem;
      expect(isChildStory(item), whereOf(item)).toBe(true);
      expectWithinChildCap(item);
    }
  });

  it('div-2d-1d-wp: a plate holds at most 10 things', () => {
    const plates = withKeys(['div-2d-1d-wp'], ['wpDivPlates']);
    for (const item of plates) {
      const each = num(item, 'a') / num(item, 'b');
      expect(each, `${whereOf(item)}: ${each} on a plate`).toBeLessThanOrEqual(10);
    }
    expect(plates.length, 'plate stories').toBeGreaterThan(800);
  });

  it('flowers and books go in no box, bag or row', () => {
    const packed = withKeys(
      ['mul-2d-1d-wp', 'div-2d-1d-wp'],
      ['wpMulRows', 'wpMulGroups', 'wpDivBoxes', 'wpDivGroups'],
    );
    for (const item of packed) {
      expect(['i:flower', 'i:book', 'i:story'], whereOf(item)).not.toContain(nounOf(item));
      expect(textsOf(item).join(' '), whereOf(item)).not.toMatch(/bông hoa|quyển sách|truyện/);
      const en = inLanguage('en', () => textsOf(item).join(' '));
      expect(en, whereOf(item)).not.toMatch(/\b(?:flowers|books|storybooks)\b/);
    }
    expect(packed.length, 'row, box and bag stories').toBeGreaterThan(5000);
  });

  it('a box holds fewer big fruit than a crate (30)', () => {
    const boxes = withKeys(['mul-2d-1d-wp', 'div-2d-1d-wp'], ['wpMulGroups', 'wpDivBoxes']);
    let fruitBoxes = 0;
    for (const item of boxes) {
      if (!BIG_FRUIT.includes(nounOf(item))) continue;
      fruitBoxes++;
      const perBox = item.story.key === 'wpMulGroups' ? num(item, 'per') : num(item, 'b');
      expect(perBox, `${whereOf(item)}: ${perBox} in a box`).toBeLessThan(30);
    }
    expect(fruitBoxes, 'boxes of big fruit').toBeGreaterThan(100);
  });
});
