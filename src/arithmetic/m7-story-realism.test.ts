// M7 realism (recipe step 4): every M7 story context maps its nouns to a real
// range, and 500 draws per tier never leave it. A bookshop holds 100–1 000
// notebooks; plates and boxes are 2–10 on a table; a class group brings 2–10
// bags of candy, plates of cakes or vases of flowers with 2–9 in each.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const DRAWS = 500;

type Range = readonly [min: number, max: number];

/** Story key → param → the real-life range of that value. */
const REAL: Readonly<Record<string, Readonly<Record<string, Range>>>> = {
  chainShopBuyBuy: { a: [100, 999], b: [10, 999], c: [10, 999] },
  chainShopBuySell: { a: [100, 999], b: [10, 999], c: [10, 999] },
  chainShopSellBuy: { a: [100, 999], b: [10, 999], c: [10, 999] },
  chainShopSellSell: { a: [100, 999], b: [10, 999], c: [10, 999] },
  zeroOnePlatesOne: { n: [2, 10] },
  zeroOneRingToss: { n: [2, 10] },
  zeroOneOneBox: { n: [2, 10] },
  cmpCandyBags: { g1: [2, 10], g2: [2, 10], p1: [2, 9], p2: [2, 9] },
  cmpCakePlates: { g1: [2, 10], g2: [2, 10], p1: [2, 9], p2: [2, 9] },
  cmpFlowerVases: { g1: [2, 10], g2: [2, 10], p1: [2, 9], p2: [2, 9] },
};

const SKILLS = ['add-sub-1000-chain', 'mul-div-zero-one', 'table-facts-compare'];

const storiesOf = (id: string, tier: SkillTier): PracticeItem[] =>
  Array.from({ length: DRAWS }, (_, seed) =>
    arithmeticItemForSkill(id, mulberry32(9000 + seed), tier),
  ).filter((item) => item.story.key in REAL);

describe('M7 story realism', () => {
  for (const id of SKILLS)
    it(`${id}: every story value stays in its real range`, () => {
      for (const tier of TIERS) {
        const items = storiesOf(id, tier);
        expect(items.length, `${id} t${tier}`).toBeGreaterThan(50);
        for (const item of items)
          for (const [param, [min, max]] of Object.entries(REAL[item.story.key] ?? {})) {
            const v = Number(item.story.params?.[param]);
            expect(v, `${item.story.key}.${param}`).toBeGreaterThanOrEqual(min);
            expect(v, `${item.story.key}.${param}`).toBeLessThanOrEqual(max);
          }
      }
    });

  it('the bookshop stock never goes below 0 or above 1 000', () => {
    for (const tier of TIERS)
      for (const item of storiesOf('add-sub-1000-chain', tier))
        for (const s of item.steps)
          if (s.kind === 'number') {
            expect(s.answer).toBeGreaterThanOrEqual(0);
            expect(s.answer).toBeLessThanOrEqual(1000);
          }
  });

  it('a class group never brings more than 90 things', () => {
    for (const tier of TIERS)
      for (const item of storiesOf('table-facts-compare', tier)) {
        const n = (k: string) => Number(item.story.params?.[k]);
        expect(n('g1') * n('p1')).toBeLessThanOrEqual(90);
        expect(n('g2') * n('p2')).toBeLessThanOrEqual(90);
      }
  });
});
