// What a class, a library, a supermarket, a warehouse and a school deal in, by the
// owner's rule table: a class keeps at most 70 pencils, erasers or crayons and at most
// 200 books or notebooks; a library holds only books and storybooks; a supermarket
// sells goods by the box, bottle or packet; rice comes in batches ("đợt") and many books
// in lots ("lô"); a two-step buying story always leaves something over; a library holds
// at most 10 000 books and more books than that sit in a book warehouse; a school counts a
// few thousand at most; a box holds no balls and at most 20 cakes; and a price fits what is
// bought.
// Every expectation is written by hand. Seeds 0–1999 × tiers 1–3, Vietnamese and English.
import { describe, expect, it } from 'vitest';
import type { PracticeItem } from '../practice/practice-scene';
import {
  inLanguage,
  nameOf,
  nounOf,
  num,
  numbersOf,
  STORY_SKILLS,
  sweep,
  whereOf,
  withKeys,
} from './arithmetic-realism-sweep-test-helpers';
import { renderArithmeticPrompt } from './arithmetic-strings';

const THEN_SUB_KEYS = ['wpMulThenSubRice', 'wpMulThenSubBooks', 'wpMulThenSubSchool'];

const CLASS_CAP: Readonly<Record<string, number>> = {
  'i:pencil': 70,
  'i:eraser': 70,
  'i:crayon': 70,
  'i:book': 200,
  'i:notebook': 200,
};

/** What one of each thing costs in a shop, in đồng. */
const PRICE: Readonly<Record<string, readonly [number, number]>> = {
  'i:notebook': [5000, 15000],
  'i:pen': [3000, 15000],
  'i:cake': [5000, 20000],
  'i:book': [10000, 20000],
};

const ownedBy = (skills: readonly string[], owner: RegExp): PracticeItem[] =>
  skills.flatMap((id) => sweep(id).filter((item) => owner.test(nameOf(item))));

const story = (item: PracticeItem): string => renderArithmeticPrompt(item.story);

describe('arithmetic word problems: what a collective deals in', () => {
  it('a class keeps at most 70 pencils, erasers or crayons and at most 200 books or notebooks', () => {
    const classes = ownedBy(
      ['add-sub-1000-wp', 'add-sub-bar-model-wp', 'mul-2d-1d-wp'],
      /^o:class_[abc]$/,
    );
    for (const item of classes) {
      const cap = CLASS_CAP[nounOf(item)];
      expect(cap, `${whereOf(item)}: a class keeps no ${nounOf(item)}`).toBeDefined();
      const held = Math.max(...numbersOf(item));
      expect(held, `${whereOf(item)}: holds ${held}`).toBeLessThanOrEqual(cap ?? 0);
    }
    expect(classes.length, 'class stories').toBeGreaterThan(1000);
  });

  it('a library holds only books and storybooks', () => {
    const libraries = ownedBy(STORY_SKILLS, /^o:library/);
    for (const item of libraries)
      expect(['i:book', 'i:story'], whereOf(item)).toContain(nounOf(item));
    expect(libraries.length, 'library stories').toBeGreaterThan(1000);
  });

  it('a supermarket sells its goods by the box, the bottle or the packet', () => {
    const shops = ownedBy(['add-sub-10000-wp', 'add-sub-100000-wp'], /^o:supermarket/);
    for (const item of shops) {
      for (const [, unit] of story(item).matchAll(/\d[\d\u202F ]* (\p{L}+)/gu))
        expect(['hộp', 'chai', 'gói', 'thùng'], whereOf(item)).toContain(unit);
      const en = inLanguage('en', () => story(item));
      for (const [, unit] of en.matchAll(/\d[\d\u202F ]* (?:more )?(\p{L}+)/gu))
        expect(['boxes', 'bottles', 'packets', 'cartons'], `${whereOf(item)} | ${en}`).toContain(
          unit,
        );
    }
    expect(shops.length, 'supermarket stories').toBeGreaterThan(300);
  });

  it('rice comes in batches and many books in lots, never in sacks or crates', () => {
    const bought = withKeys(['mul-3d-1d-wp', 'mul-div-large-wp'], THEN_SUB_KEYS);
    for (const item of bought) {
      const vi = story(item);
      const en = inLanguage('en', () => story(item));
      if (item.story.key === 'wpMulThenSubRice') {
        expect(vi, whereOf(item)).toMatch(/ đợt gạo, mỗi đợt /);
        expect(en, `${whereOf(item)} | ${en}`).toMatch(/ batches of rice\b/);
      } else {
        expect(vi, whereOf(item)).toMatch(/ lô sách, mỗi lô /);
        expect(en, `${whereOf(item)} | ${en}`).toMatch(/ lots of books\b/);
      }
      expect(vi, whereOf(item)).not.toMatch(/\bbao\b|thùng/);
      expect(en, `${whereOf(item)} | ${en}`).not.toMatch(/sack|crate/);
    }
    expect(bought.length, 'two-step buying stories').toBeGreaterThan(1000);
  });

  it('a two-step buying story always leaves something over', () => {
    const bought = withKeys(['mul-3d-1d-wp', 'mul-div-large-wp'], THEN_SUB_KEYS);
    for (const item of bought) {
      const last = item.steps.at(-1);
      const left = last?.kind === 'number' ? last.answer : Number.NaN;
      expect(left, `${whereOf(item)}: ${left} left`).toBeGreaterThan(0);
    }
    expect(bought.length, 'two-step buying stories').toBeGreaterThan(1000);
  });

  it('a library holds at most 10 000 books; more books than that sit in a book warehouse', () => {
    const libraries = STORY_SKILLS.flatMap((id) =>
      sweep(id).filter((item) => /Thư viện|thư viện/.test(story(item))),
    );
    for (const item of libraries) {
      const most = Math.max(...numbersOf(item));
      expect(most, `${whereOf(item)}: a library with ${most} books`).toBeLessThanOrEqual(10000);
    }
    expect(libraries.length, 'library stories').toBeGreaterThan(1000);
    const manyBooks = withKeys(
      ['mul-3d-1d-wp', 'mul-div-large-wp'],
      ['wpMulTimesBooks', 'wpMulThenSubBooks'],
    ).filter((item) => Math.max(...numbersOf(item)) > 10000);
    for (const item of manyBooks) {
      expect(story(item), whereOf(item)).toMatch(/^Kho sách nhập .+\. Kho xuất đi /);
      const en = inLanguage('en', () => story(item));
      expect(en, `${whereOf(item)} | ${en}`).toMatch(
        /^The book warehouse takes in .+\. The warehouse ships out /,
      );
    }
    expect(manyBooks.length, 'stories with more than 10 000 books').toBeGreaterThan(300);
  });

  it('a school counts at most 5 000 pupils, books or pens', () => {
    const schools = STORY_SKILLS.flatMap((id) =>
      sweep(id).filter((item) => story(item).startsWith('Trường ')),
    );
    for (const item of schools) {
      const most = Math.max(...numbersOf(item));
      expect(most, `${whereOf(item)}: counts ${most}`).toBeLessThanOrEqual(5000);
    }
    expect(schools.length, 'school stories').toBeGreaterThan(1000);
  });

  it('mul-div-large-wp: each thing costs what it costs in a shop', () => {
    const buys = withKeys(['mul-div-large-wp'], ['wpMoneyChange']);
    for (const item of buys) {
      const range = PRICE[nounOf(item)];
      expect(range, `${whereOf(item)}: no price for ${nounOf(item)}`).toBeDefined();
      const [least, most] = range ?? [0, 0];
      const each = num(item, 'per');
      expect(each % 1000, `${whereOf(item)}: ${each} đồng`).toBe(0);
      expect(each, `${whereOf(item)}: ${each} đồng`).toBeGreaterThanOrEqual(least);
      expect(each, `${whereOf(item)}: ${each} đồng`).toBeLessThanOrEqual(most);
    }
    expect(buys.length, 'money-change stories').toBeGreaterThan(500);
  });

  it('a box holds no balls and at most 20 cakes', () => {
    const boxes = withKeys(['mul-2d-1d-wp', 'div-2d-1d-wp'], ['wpMulGroups', 'wpDivBoxes']);
    let cakeBoxes = 0;
    for (const item of boxes) {
      expect(nounOf(item), whereOf(item)).not.toBe('i:ball');
      expect(story(item), whereOf(item)).not.toMatch(/quả bóng/);
      const en = inLanguage('en', () => story(item));
      expect(en, `${whereOf(item)} | ${en}`).not.toMatch(/\bballs\b/);
      if (nounOf(item) !== 'i:cake') continue;
      cakeBoxes++;
      const perBox = item.story.key === 'wpMulGroups' ? num(item, 'per') : num(item, 'b');
      expect(perBox, `${whereOf(item)}: ${perBox} cakes in a box`).toBeLessThanOrEqual(20);
    }
    expect(boxes.length, 'box stories').toBeGreaterThan(3000);
    expect(cakeBoxes, 'boxes of cakes').toBeGreaterThan(10);
  });
});
