// Blocking price-realism test for the money word skills (R328 B3, phase
// file: "test khoảng hợp lý cho tiền: mọi giá sinh ra nằm trong bảng giá;
// tiền trả lại không âm và trả được bằng tờ có thật"). With 2 skills ×
// 3 tiers × 2000 seeds, every generated price must come from the per-item
// table in money-prices.ts, and the canteen must sell food only (no books
// or stationery).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { CANTEEN_NOUNS } from '../reasoning/reasoning-distractors';
import { moneyItemForSkill } from './money-item-for-skill';
import { PRICE_BY_ITEM } from './money-prices';
import { smallestNoteAbove, TOTAL_MAX } from './money-ranges';
import type { MoneyItem } from './money-scene-types';
import { parseMoney } from './money-test-oracles';

const SKILLS = ['money-change-back', 'money-wp'] as const;
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

/** Independent price ceilings per item (R331 "nên sửa"): the test pins the
 *  maxima itself, so a mutant that raises the table still fails — the
 *  "price comes from the table" check alone would let it through. */
const PRICE_CEILING: Readonly<Record<string, number>> = {
  'i:marble': 1000,
  'i:candy': 2000,
  'i:flower': 5000,
  'i:book': 10000,
  'i:apple': 10000,
  'i:orange': 10000,
  'i:ball': 10000,
  'i:notebook': 10000,
  'i:pencil': 5000,
  'i:cake': 10000,
  'i:banana': 5000,
  'i:mango': 10000,
  'i:eraser': 2000,
  'i:crayon': 5000,
  'i:pen': 5000,
};

/** The (item, price) pairs of an item: change-back has one, money-wp T2 has two. */
function pricePairs(item: MoneyItem): { itemKey: string; price: number }[] {
  const p = item.story.params as Record<string, string | number | undefined>;
  const one = (itemKey: string, priceKey: string) => ({
    itemKey: String(p[itemKey]),
    price: parseMoney(String(p[priceKey])),
  });
  if (item.skillId === 'money-wp' && item.tier === 2)
    return [one('item1', 'price1'), one('item2', 'price2')];
  return [one('item', 'price')];
}

function totalOf(item: MoneyItem): number {
  const p = item.story.params as Record<string, string | number | undefined>;
  if (item.skillId === 'money-wp' && item.tier === 2)
    return (
      Number(p.count1) * parseMoney(String(p.price1)) +
      Number(p.count2) * parseMoney(String(p.price2))
    );
  return Number(p.count) * parseMoney(String(p.price));
}

describe('money price realism (R328 B3)', () => {
  it('the canteen sells food only (no books or stationery)', () => {
    for (const item of CANTEEN_NOUNS)
      expect(
        ['i:book', 'i:notebook', 'i:pencil', 'i:eraser', 'i:crayon'],
        `canteen sells ${item}`,
      ).not.toContain(item);
    // Every canteen item must have a price in the table.
    for (const item of CANTEEN_NOUNS) expect(PRICE_BY_ITEM[item]).toBeDefined();
  });

  for (const skillId of SKILLS)
    for (const tier of TIERS)
      it(`${skillId} tier ${tier}: prices from the table`, () => {
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = moneyItemForSkill(skillId, mulberry32(seed), tier);
          const where = `${skillId} ${item.story.key} seed ${seed}`;
          for (const { itemKey, price } of pricePairs(item)) {
            const table = PRICE_BY_ITEM[itemKey];
            expect(table, `${where}: ${itemKey} has a price range`).toBeDefined();
            expect(table, `${where}: ${price} is a realistic price for ${itemKey}`).toContain(
              price,
            );
            expect(price % 1000, where).toBe(0);
            expect(
              price,
              `${where}: ${itemKey} costs at most ${PRICE_CEILING[itemKey]}`,
            ).toBeLessThanOrEqual(PRICE_CEILING[itemKey] ?? 0);
          }
          expect(totalOf(item), `${where}: total fits the lesson`).toBeLessThanOrEqual(TOTAL_MAX);
          if (skillId === 'money-change-back') {
            const paid = parseMoney(String((item.story.params as Record<string, unknown>).paid));
            expect(paid, where).toBe(smallestNoteAbove(totalOf(item)));
          }
          if (item.story.key === 'changeStoryCanteen') {
            const itemKey = String((item.story.params as Record<string, unknown>).item);
            expect(CANTEEN_NOUNS, `${where}: canteen sells ${itemKey}`).toContain(itemKey);
          }
        }
      });
});
