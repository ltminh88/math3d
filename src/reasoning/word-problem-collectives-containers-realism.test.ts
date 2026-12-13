// Places and containers in the reasoning word problems read like real life: a class holds
// 10–70 of a thing, a desk at most 20, a shop, a market stall and a garden at least 10 (a
// shop at least 21 when the factor leaves room), a crate at least 5; storeroom boxes hold
// at least 10 things, shop boxes at least 5. Flowers and books go in no box, basket or bag;
// a basket (rổ, giỏ) holds only fruit, at most 40, and a bigger lot is a crate (thùng); a
// gift box holds no balls; a shop packs 30 or more big fruit into a crate, not a box; a rope
// is cut in metres. Every expectation is written by hand. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import {
  inLanguage,
  nounOf,
  num,
  promptsOf,
  STORY_SKILLS,
  sweep,
  textsOf,
  whereOf,
  withKeys,
} from './realism-sweep-test-helpers';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningItem } from './reasoning-types';

const COMPARE = ['wp-times-compare', 'wp-difference-compare'];
const FRUIT = ['i:apple', 'i:orange', 'i:banana', 'i:mango'];
/** The most a compare story holds at each tier (the tier's base range). */
const TOP: Readonly<Record<number, number>> = { 1: 20, 2: 50, 3: 90 };
const CONTAINER = /(?<!\p{L})(?:hộp|rổ|giỏ|túi)(?!\p{L})/iu;
const BASKET = /(?<!\p{L})(?:rổ|giỏ)(?!\p{L})/iu;

const viStory = (item: ReasoningItem): string => inLanguage('vi', () => renderPrompt(item.story));
const viTexts = (item: ReasoningItem): string => inLanguage('vi', () => textsOf(item).join(' | '));
const enTexts = (item: ReasoningItem): string => inLanguage('en', () => textsOf(item).join(' | '));

function expectBetween(item: ReasoningItem, values: number[], min: number, max: number): void {
  for (const v of values) {
    expect(v, whereOf(item)).toBeGreaterThanOrEqual(min);
    expect(v, whereOf(item)).toBeLessThanOrEqual(max);
  }
}

describe('places in the reasoning word problems', () => {
  it('each class holds 10 to 70 of a thing', () => {
    const compared = withKeys(COMPARE, ['wpCompareClasses']);
    const pooled = withKeys(['expr-from-story'], ['exprStoryShare']);
    expect(compared.length).toBeGreaterThan(300);
    expect(pooled.length).toBeGreaterThan(300);
    for (const item of compared)
      expectBetween(item, [num(item, 'big'), num(item, 'small')], 10, 70);
    for (const item of pooled) expectBetween(item, [num(item, 'a'), num(item, 'b')], 10, 70);
  });

  it('a desk holds at most 20 things', () => {
    const desks = withKeys(COMPARE, ['wpCompareDesks']);
    expect(desks.length).toBeGreaterThan(300);
    for (const item of desks) expect(num(item, 'big'), whereOf(item)).toBeLessThanOrEqual(20);
  });

  it('a shop, a market stall and a garden hold at least 10; a shop 21 when the factor allows', () => {
    const places = withKeys(COMPARE, ['wpCompareShops', 'wpCompareStalls', 'wpCompareGardens']);
    expect(places.length).toBeGreaterThan(900);
    for (const item of places) {
      const [big, small] = [num(item, 'big'), num(item, 'small')];
      expect(small, whereOf(item)).toBeGreaterThanOrEqual(10);
      if (item.story.key === 'wpCompareShops' && (big / small) * 21 <= (TOP[item.tier] ?? 0))
        expect(small, whereOf(item)).toBeGreaterThanOrEqual(21);
    }
  });

  it('a crate holds at least 5 things', () => {
    const crates = withKeys(COMPARE, ['wpCompareCrates']);
    expect(crates.length).toBeGreaterThan(300);
    for (const item of crates) expect(num(item, 'small'), whereOf(item)).toBeGreaterThanOrEqual(5);
  });

  it('a storeroom box holds at least 10 things, a shop box at least 5', () => {
    const stores = sweep('wp-unit-then-times').filter((i) =>
      i.story.key.startsWith('wpUnitThenTimesS'),
    );
    expect(stores.length).toBeGreaterThan(1500);
    for (const item of stores) {
      const unit = num(item, 'total') / num(item, 'boxes');
      const floor = item.story.key.startsWith('wpUnitThenTimesStore') ? 10 : 5;
      expect(unit, whereOf(item)).toBeGreaterThanOrEqual(floor);
    }
  });
});

describe('containers in the reasoning word problems', () => {
  it('flowers and books go in no box, basket or bag', () => {
    let packed = 0;
    for (const id of STORY_SKILLS)
      for (const item of sweep(id)) {
        if (!CONTAINER.test(viTexts(item))) continue;
        packed++;
        expect(['i:flower', 'i:book'], whereOf(item)).not.toContain(nounOf(item));
      }
    expect(packed).toBeGreaterThan(5000);
  });

  it('a basket (rổ, giỏ) holds only fruit, at most 40', () => {
    let baskets = 0;
    for (const id of STORY_SKILLS)
      for (const item of sweep(id)) {
        const story = viStory(item);
        if (!BASKET.test(story)) continue;
        baskets++;
        if (item.story.params?.item !== undefined)
          expect(FRUIT, whereOf(item)).toContain(nounOf(item));
        for (const n of story.match(/\d+/g) ?? [])
          expect(Number(n), whereOf(item)).toBeLessThanOrEqual(40);
      }
    expect(baskets).toBeGreaterThan(500);
  });

  it('a counted-down basket of oranges is a crate once it holds more than 40', () => {
    const down = sweep('pattern-skip-count').filter((i) => i.story.params?.start !== undefined);
    const crates = down.filter((i) => num(i, 'start') > 40);
    expect(crates.length).toBeGreaterThan(50);
    expect(down.length - crates.length).toBeGreaterThan(50);
    for (const item of down) {
      const start = num(item, 'start');
      const [vi, en] = [viStory(item), inLanguage('en', () => renderPrompt(item.story))];
      expect(vi, whereOf(item)).toMatch(
        new RegExp(`^${start > 40 ? 'Thùng' : 'Rổ'} có ${start} quả cam\\. `),
      );
      expect(en, whereOf(item)).toMatch(
        new RegExp(`^The ${start > 40 ? 'crate' : 'basket'} has ${start} oranges\\. `),
      );
    }
  });

  it('a gift box holds no balls', () => {
    const gifts = withKeys(COMPARE, ['wpCompareGiftBoxes']);
    expect(gifts.length).toBeGreaterThan(500);
    for (const item of gifts) expect(nounOf(item), whereOf(item)).not.toBe('i:ball');
  });

  it('a shop or a storeroom packs 30 or more big fruit into a crate, not a box', () => {
    const lots = sweep('wp-unit-then-times').filter(
      (i) =>
        i.story.key.startsWith('wpUnitThenTimesS') &&
        FRUIT.includes(nounOf(i)) &&
        num(i, 'total') / num(i, 'boxes') >= 30,
    );
    expect(lots.length).toBeGreaterThan(0);
    for (const item of lots) {
      expect(viTexts(item), whereOf(item)).toMatch(/thùng/);
      expect(viTexts(item), whereOf(item)).not.toMatch(/hộp/);
      expect(enTexts(item), whereOf(item)).toMatch(/crate/);
      expect(enTexts(item), whereOf(item)).not.toMatch(/\bbox/);
    }
  });

  it('a rope is cut into pieces measured in metres', () => {
    const ropes = withKeys(['div-rem-floor'], ['divRemFloorRope']);
    expect(ropes.length).toBeGreaterThan(500);
    for (const item of ropes) {
      const [total, per] = [num(item, 'total'), num(item, 'per')];
      const vi = inLanguage('vi', () => promptsOf(item).map(renderPrompt));
      const en = inLanguage('en', () => promptsOf(item).map(renderPrompt));
      expect(vi[0]).toBe(
        `Có một sợi dây dài ${total} m. Cắt thành các đoạn, mỗi đoạn dài ${per} m.`,
      );
      expect(en[0]).toBe(`There is a rope ${total} m long. Cut it into pieces ${per} m long.`);
      expect(vi.join(' | '), whereOf(item)).not.toMatch(/cm|xăng-ti-mét/);
      expect(en.join(' | '), whereOf(item)).not.toMatch(/\bcm\b|centimet/);
    }
  });
});
