// Money generators (word skills, phase 14): change back from a note, and shopping word
// problems. Scene-free: the story carries every amount as formatted text, so these two
// skills play in the dialog today. Change is a number-pad step (phase file).
import { pick, randInt, shuffle } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { Candidate } from '../reasoning/reasoning-distractors';
import {
  CANTEEN_NOUNS,
  NO_ANIMAL_NOUNS,
  numberStep,
  pickName,
  ref,
} from '../reasoning/reasoning-distractors';
import { moneyChoiceStep, moneyItem } from './money-distractors';
import { pickPrice } from './money-prices';
import { DENOMINATIONS, smallestNoteAbove, TOTAL_MAX } from './money-ranges';
import type { MoneyGenerator } from './money-scene-types';
import { formatMoney } from './money-strings';

/** M2: a second situation — the same purchase at the school canteen. */
const CHANGE_FORMS: readonly FormOption<'shop' | 'canteen'>[] = [
  { form: 'shop', minTier: 1 },
  { form: 'canteen', minTier: 1 },
];

export const moneyChangeBack: MoneyGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, CHANGE_FORMS);
  const name = pickName(rng);
  // R328 B3: the canteen sells food only; the shop sells no animals, and
  // every item costs its own realistic price from the price table.
  const item = form === 'canteen' ? pick(rng, CANTEEN_NOUNS) : pick(rng, NO_ANIMAL_NOUNS);
  const count = tier === 1 ? 1 : randInt(rng, 2, tier === 2 ? 3 : 5);
  const price = pickPrice(rng, item);
  const total = count * price;
  const paid = smallestNoteAbove(total) as number;
  const story =
    form === 'canteen'
      ? ref('changeStoryCanteen', {
          name,
          count,
          item,
          price: formatMoney(price),
          paid: formatMoney(paid),
        })
      : ref('changeStory', {
          name,
          count,
          item,
          price: formatMoney(price),
          paid: formatMoney(paid),
        });
  if (tier === 1) {
    return moneyItem(
      'money-change-back',
      tier,
      story,
      [numberStep(ref('askChange'), paid - total)],
      [paid - total],
    );
  }
  return moneyItem(
    'money-change-back',
    tier,
    story,
    [numberStep(ref('askChangeTotal'), total), numberStep(ref('askChange'), paid - total)],
    [total, paid - total],
  );
};

const WP_NOUNS = ['i:notebook', 'i:pen', 'i:cake', 'i:book'] as const;

/** M2: a second situation per tier — saving, a gift, buying for the class. */
const MONEY_WP_T1_FORMS: readonly FormOption<'buy' | 'save'>[] = [
  { form: 'buy', minTier: 1 },
  { form: 'save', minTier: 1 },
];
const MONEY_WP_T2_FORMS: readonly FormOption<'two' | 'gift'>[] = [
  { form: 'two', minTier: 1 },
  { form: 'gift', minTier: 1 },
];
const MONEY_WP_T3_FORMS: readonly FormOption<'left' | 'class'>[] = [
  { form: 'left', minTier: 1 },
  { form: 'class', minTier: 1 },
];

export const moneyWp: MoneyGenerator = (rng, tier) => {
  const name = pickName(rng);
  if (tier === 1) {
    const form = pickForm(rng, tier, MONEY_WP_T1_FORMS);
    const item = pick(rng, WP_NOUNS);
    const count = randInt(rng, 2, 4);
    // R328 B3: the price is the item's own realistic price.
    const price = pickPrice(rng, item);
    const total = count * price;
    const candidates: Candidate<number>[] = [
      // Review #40: no "count + price" glue ("1 003 đồng"). The add-instead-of-times
      // child adds the price (count - 1) times — one item short; the other miss is one
      // note too many.
      { value: (count - 1) * price, misconception: 'add-instead-of-times' },
      { value: total + price, misconception: 'near-miss' },
    ];
    const step =
      form === 'save'
        ? moneyChoiceStep(rng, ref('askSaveTotal', { name, count }), total, candidates)
        : moneyChoiceStep(rng, ref('askWpTotal', { name }), total, candidates);
    return moneyItem(
      'money-wp',
      tier,
      form === 'save'
        ? ref('wpSaveStory', { name, count, item, price: formatMoney(price) })
        : ref('wpBuyStory', { name, count, item, price: formatMoney(price) }),
      [step],
      [total],
    );
  }
  if (tier === 2) {
    const form = pickForm(rng, tier, MONEY_WP_T2_FORMS);
    const shuffled = shuffle(rng, [...WP_NOUNS]);
    const item1 = shuffled[0] as (typeof WP_NOUNS)[number];
    const item2 = shuffled[1] as (typeof WP_NOUNS)[number];
    const count1 = randInt(rng, 2, 3);
    const count2 = randInt(rng, 2, 3);
    // R328 B3: each gift costs its own realistic price.
    const price1 = pickPrice(rng, item1);
    const price2 = pickPrice(rng, item2);
    const total = count1 * price1 + count2 * price2;
    const candidates: Candidate<number>[] = [
      { value: count1 * price1, misconception: 'one-step-only' },
      { value: count2 * price2, misconception: 'one-step-only' },
    ];
    const step = moneyChoiceStep(rng, ref('askWpTotal', { name }), total, candidates);
    return moneyItem(
      'money-wp',
      tier,
      form === 'gift'
        ? ref('wpGiftStory', {
            name,
            count1,
            item1,
            price1: formatMoney(price1),
            count2,
            item2,
            price2: formatMoney(price2),
          })
        : ref('wpTwoStory', {
            name,
            count1,
            item1,
            price1: formatMoney(price1),
            count2,
            item2,
            price2: formatMoney(price2),
          }),
      [step],
      [total],
    );
  }
  const form = pickForm(rng, tier, MONEY_WP_T3_FORMS);
  const item = pick(rng, WP_NOUNS);
  const count = randInt(rng, 2, 4);
  // R328 B3: the price is the item's own realistic price.
  const price = pickPrice(rng, item);
  const total = count * price;
  const have = (DENOMINATIONS.find((d) => d > total && d <= TOTAL_MAX) ?? 100000) as number;
  return moneyItem(
    'money-wp',
    tier,
    form === 'class'
      ? ref('wpClassStory', {
          name,
          have: formatMoney(have),
          count,
          item,
          price: formatMoney(price),
        })
      : ref('wpLeftStory', {
          name,
          have: formatMoney(have),
          count,
          item,
          price: formatMoney(price),
        }),
    [
      numberStep(ref('askWpTotal', { name }), total),
      numberStep(ref('askWpLeft', { name }), have - total),
    ],
    [total, have - total],
  );
};
