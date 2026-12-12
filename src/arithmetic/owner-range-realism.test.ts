// Owner-range realism (PR B): the owner follows the largest number in the
// story (M379 table, R492 edits). A named child holds at most 40 things;
// 41–200 belongs to a class or a home garden (rice at home is 41–100 kg);
// 201+ belongs to a school, library, bookshop or fruit shop; 1 000+ to a
// warehouse, fruit depot, farm or factory; 5 001+ to a supermarket. Verbs
// fit the owner (a library lends, a warehouse ships out, a factory
// produces, a garden harvests), and the English story names the owner in
// English — no Vietnamese owner name leaks through. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import { fractionItemForSkill } from '../fractions/fraction-item-for-skill';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { reasoningItemForSkill } from '../reasoning/reasoning-item-for-skill';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];

/** Vietnamese owner words: any of these in an English rendering is a leak
 *  (R504: "Chợ has 1 052 bananas"). Proper names (Hùng, Lan, …) keep their
 *  spelling in English, so the check names the collective owners, not every
 *  diacritic. */
const VI_OWNER_WORDS =
  /Trường|Nhà|Chợ|Thư viện|thư viện|Nhà sách|nhà sách|Cửa hàng|cửa hàng|Siêu thị|siêu thị|Vựa|vựa|Nông trại|nông trại|Nhà máy|nhà máy|Lớp|lớp|Vườn|vườn|hàng xóm|\bKho\b|\bkho\b/;

/** Owner ref → the largest-number range it may own, and the nouns that fit. */
const OWNERS: Readonly<Record<string, { min: number; max: number; items: readonly string[] }>> = {
  'o:school': {
    min: 201,
    max: 5000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:chair', 'i:chalkBox'],
  },
  'o:school_a': {
    min: 201,
    max: 5000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:chair', 'i:chalkBox'],
  },
  'o:school_b': {
    min: 201,
    max: 5000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:chair', 'i:chalkBox'],
  },
  'o:class_a': {
    min: 41,
    max: 200,
    items: ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'],
  },
  'o:class_b': {
    min: 41,
    max: 200,
    items: ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'],
  },
  'o:class_c': {
    min: 41,
    max: 200,
    items: ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'],
  },
  'o:home': { min: 41, max: 100, items: ['i:riceKg'] },
  'o:home_a': { min: 41, max: 100, items: ['i:riceKg'] },
  'o:home_b': { min: 41, max: 100, items: ['i:riceKg'] },
  'o:garden': {
    min: 41,
    max: 200,
    items: ['i:apple', 'i:orange', 'i:mango', 'i:banana'],
  },
  'o:garden_a': {
    min: 41,
    max: 200,
    items: ['i:apple', 'i:orange', 'i:mango', 'i:banana'],
  },
  'o:garden_b': {
    min: 41,
    max: 200,
    items: ['i:apple', 'i:orange', 'i:mango', 'i:banana'],
  },
  'o:library': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:story', 'i:notebook'],
  },
  'o:library_a': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:story', 'i:notebook'],
  },
  'o:library_b': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:story', 'i:notebook'],
  },
  'o:bookshop': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:eraser'],
  },
  'o:bookshop_a': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:eraser'],
  },
  'o:bookshop_b': {
    min: 201,
    max: 10000,
    items: ['i:book', 'i:notebook', 'i:pen', 'i:eraser'],
  },
  'o:fruit_shop': {
    min: 201,
    max: 5000,
    items: ['i:banana', 'i:mango', 'i:orange', 'i:cake'],
  },
  'o:fruit_shop_a': {
    min: 201,
    max: 5000,
    items: ['i:banana', 'i:mango', 'i:orange', 'i:cake'],
  },
  'o:fruit_shop_b': {
    min: 201,
    max: 5000,
    items: ['i:banana', 'i:mango', 'i:orange', 'i:cake'],
  },
  'o:supermarket': {
    min: 5001,
    max: 50000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'],
  },
  'o:supermarket_a': {
    min: 5001,
    max: 50000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'],
  },
  'o:supermarket_b': {
    min: 5001,
    max: 50000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'],
  },
  'o:warehouse': {
    min: 1000,
    max: 100000,
    items: ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'],
  },
  'o:warehouse_a': {
    min: 1000,
    max: 100000,
    items: ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'],
  },
  'o:warehouse_b': {
    min: 1000,
    max: 100000,
    items: ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'],
  },
  'o:fruit_depot': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple'],
  },
  'o:fruit_depot_a': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple'],
  },
  'o:fruit_depot_b': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple'],
  },
  'o:farm': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple', 'i:chicken', 'i:fish'],
  },
  'o:farm_a': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple', 'i:chicken', 'i:fish'],
  },
  'o:farm_b': {
    min: 1000,
    max: 100000,
    items: ['i:mango', 'i:orange', 'i:apple', 'i:chicken', 'i:fish'],
  },
  'o:factory': {
    min: 1000,
    max: 100000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'],
  },
  'o:factory_a': {
    min: 1000,
    max: 100000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'],
  },
  'o:factory_b': {
    min: 1000,
    max: 100000,
    items: ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'],
  },
};

/** Story keys each verb family may use (buy / harvest / produce / give). */
const STORY_KEYS: Readonly<Record<string, readonly string[]>> = {
  buy: [
    'wpAddHave',
    'wpSubGive',
    'wpTwoStepAdd',
    'wpTwoStepLeft',
    'wpMissingAddend',
    'wpStartUnknownAdd',
    'wpStartUnknownSub',
    'wpCompare',
  ],
  handout: [
    'wpAddHave',
    'wpSubGiveHandout',
    'wpTwoStepAdd',
    'wpTwoStepLeftHandout',
    'wpMissingAddend',
    'wpStartUnknownAdd',
    'wpStartUnknownSubHandout',
    'wpCompare',
  ],
  lend: [
    'wpAddHave',
    'wpSubGiveLend',
    'wpTwoStepAdd',
    'wpTwoStepLeftLend',
    'wpMissingAddend',
    'wpStartUnknownAdd',
    'wpStartUnknownSubLend',
    'wpCompare',
  ],
  sell: [
    'wpAddHave',
    'wpSubGiveSell',
    'wpTwoStepAdd',
    'wpTwoStepLeftSell',
    'wpMissingAddend',
    'wpStartUnknownAdd',
    'wpStartUnknownSubSell',
    'wpCompare',
  ],
  ship: [
    'wpAddHave',
    'wpSubGiveOut',
    'wpTwoStepAdd',
    'wpTwoStepLeftOut',
    'wpMissingAddend',
    'wpStartUnknownAdd',
    'wpStartUnknownSubOut',
    'wpCompare',
  ],
  harvest: [
    'wpAddHaveHarvest',
    'wpSubGive',
    'wpTwoStepAddHarvest',
    'wpTwoStepLeftHarvest',
    'wpMissingAddend',
    'wpStartUnknownAddHarvest',
    'wpStartUnknownSub',
    'wpCompare',
  ],
  produce: [
    'wpAddHaveProduce',
    'wpSubGiveOut',
    'wpTwoStepAddProduce',
    'wpTwoStepLeftProduce',
    'wpMissingAddend',
    'wpStartUnknownAddProduce',
    'wpStartUnknownSubOut',
    'wpCompare',
  ],
};

/** Owner ref → the verb family it speaks. */
const VERB_FAMILY: Readonly<Record<string, keyof typeof STORY_KEYS>> = {
  'o:school': 'handout',
  'o:class_a': 'handout',
  'o:class_b': 'handout',
  'o:class_c': 'handout',
  'o:home': 'buy',
  'o:garden': 'harvest',
  'o:library': 'lend',
  'o:bookshop': 'sell',
  'o:fruit_shop': 'sell',
  'o:supermarket': 'sell',
  'o:warehouse': 'ship',
  'o:fruit_depot': 'sell',
  'o:farm': 'sell',
  'o:factory': 'produce',
};

/** Two-step story key → the step-1 question key it must ask. */
const STEP_ONE_ASK: Readonly<Record<string, string>> = {
  wpTwoStepAdd: 'askAfterFirstBuy',
  wpTwoStepLeft: 'askAfterBuy',
  wpTwoStepLeftOut: 'askAfterBuy',
  wpTwoStepLeftLend: 'askAfterBuy',
  wpTwoStepLeftHandout: 'askAfterBuy',
  wpTwoStepLeftSell: 'askAfterBuy',
  wpTwoStepAddHarvest: 'askAfterFirstHarvest',
  wpTwoStepLeftHarvest: 'askAfterHarvest',
  wpTwoStepAddProduce: 'askAfterFirstProduce',
  wpTwoStepLeftProduce: 'askAfterProduce',
};

/** The largest number in an item: every story number plus every answer. */
const maxOf = (item: PracticeItem): number => {
  const params = Object.values(item.story.params ?? {}).filter(
    (v): v is number => typeof v === 'number',
  );
  const answers = item.steps
    .filter((s): s is ReasoningStep & { kind: 'number' } => s.kind === 'number')
    .map((s) => s.answer);
  return Math.max(0, ...params, ...answers, ...(item.work ?? []));
};

/** The base owner ref for a name param (compare frames use the _a/_b form). */
const ownerOf = (name: string): string =>
  name.startsWith('o:class_') ? name : name.replace(/_[ab]$/, '');

const WP_SKILLS = ['add-sub-1000-wp', 'add-sub-10000-wp', 'add-sub-100000-wp'] as const;

describe('owner-range realism', () => {
  for (const id of WP_SKILLS)
    it(`${id}: a named child holds at most 40, a collective owns by range`, () => {
      let named = 0;
      let collective = 0;
      for (const tier of TIERS) {
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const name = String(item.story.params?.name ?? '');
          const itemNoun = String(item.story.params?.item ?? '');
          const max = maxOf(item);
          const where = `${id} t${tier} #${seed} (${item.story.key} max ${max})`;
          if (!name.startsWith('o:')) {
            named++;
            expect(max, `${where}: named child holds ${max}`).toBeLessThanOrEqual(40);
            continue;
          }
          collective++;
          const owner = OWNERS[name];
          expect(owner, `${where}: unknown owner ${name}`).toBeDefined();
          if (!owner) continue;
          expect(max, `${where}: ${name} owns ${max}`).toBeGreaterThanOrEqual(owner.min);
          expect(max, `${where}: ${name} owns ${max}`).toBeLessThanOrEqual(owner.max);
          expect(owner.items, `${where}: ${name} holds ${itemNoun}`).toContain(itemNoun);
          const family = VERB_FAMILY[ownerOf(name)] ?? 'buy';
          expect(STORY_KEYS[family] ?? [], `${where}: ${name} says ${item.story.key}`).toContain(
            item.story.key,
          );
        }
        expect(collective, `${id} t${tier} collective stories`).toBeGreaterThan(0);
      }
      // Named-child stories are rare where the numbers run large (tier 2 of
      // the 1 000 skill almost never stays under 40; the 10 000 and 100 000
      // skills never do, their smallest operands are 1 000 and 10 000), so
      // the count is only asserted where small numbers occur.
      if (id === 'add-sub-1000-wp') expect(named, `${id} named-child stories`).toBeGreaterThan(0);
      expect(collective, `${id} collective stories`).toBeGreaterThan(0);
    });

  for (const id of WP_SKILLS)
    it(`${id}: the two-step first question names the first verb`, () => {
      for (const tier of TIERS) {
        let twoStep = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const want = STEP_ONE_ASK[item.story.key];
          if (!want) continue;
          twoStep++;
          const step = item.steps[0];
          if (step?.kind !== 'number')
            throw new Error(`${id} t${tier} #${seed}: first step is not a number step`);
          expect(step.prompt.key, `${id} t${tier} #${seed} (${item.story.key})`).toBe(want);
        }
        if (tier > 1) expect(twoStep, `${id} t${tier} two-step stories`).toBeGreaterThan(50);
      }
    });

  for (const id of [...WP_SKILLS, 'add-sub-bar-model-wp'] as const)
    it(`${id}: the English story names the owner in English`, () => {
      setLanguage('en');
      try {
        for (const tier of TIERS)
          for (let seed = 0; seed < SEEDS; seed++) {
            const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
            const texts = [
              renderArithmeticPrompt(item.story),
              ...item.steps.map((s) => ('prompt' in s ? renderArithmeticPrompt(s.prompt) : '')),
            ].join(' ');
            expect(texts, `${id} t${tier} #${seed}: ${texts}`).not.toMatch(VI_OWNER_WORDS);
          }
      } finally {
        setLanguage('vi');
      }
    });

  it('add-sub-bar-model-wp: the owner follows the shared table and buys', () => {
    for (const tier of TIERS) {
      let collective = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = arithmeticItemForSkill('add-sub-bar-model-wp', mulberry32(seed), tier);
        const name = String(item.story.params?.name ?? '');
        const itemNoun = String(item.story.params?.item ?? '');
        const max = maxOf(item);
        const where = `bar-model t${tier} #${seed} (${item.story.key} max ${max})`;
        if (!name.startsWith('o:')) {
          expect(max, `${where}: named child holds ${max}`).toBeLessThanOrEqual(40);
          continue;
        }
        collective++;
        // A bar model always buys more, so the owner must be one that buys:
        // no garden (harvests) and no factory (produces).
        expect(name, `${where}: garden owns a bar model`).not.toMatch(/^o:garden/);
        expect(name, `${where}: factory owns a bar model`).not.toMatch(/^o:factory/);
        const owner = OWNERS[name];
        expect(owner, `${where}: unknown owner ${name}`).toBeDefined();
        if (!owner) continue;
        expect(max, `${where}: ${name} owns ${max}`).toBeGreaterThanOrEqual(owner.min);
        expect(max, `${where}: ${name} owns ${max}`).toBeLessThanOrEqual(owner.max);
        expect(owner.items, `${where}: ${name} holds ${itemNoun}`).toContain(itemNoun);
      }
      expect(collective, `bar-model t${tier} collective stories`).toBeGreaterThan(0);
    }
  });

  it('wp-*: each named child holds at most 40', () => {
    for (const id of [
      'wp-divide-then-add',
      'wp-divide-then-sub',
      'wp-more-less-then-total',
      'wp-times-then-sub',
    ] as const)
      for (const tier of TIERS) {
        let seen = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = reasoningItemForSkill(id, mulberry32(seed), tier);
          const a = Number(item.story.params?.a);
          expect(a, `${id} t${tier} #${seed}: a is ${a}`).toBeLessThanOrEqual(40);
          seen++;
        }
        expect(seen).toBe(SEEDS);
      }
  });

  it('fraction-wp: share and give name nothing alive', () => {
    for (const tier of TIERS) {
      let shareGive = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = fractionItemForSkill('fraction-wp', mulberry32(seed), tier);
        if (item.story.key !== 'wpShare' && item.story.key !== 'wpGive') continue;
        shareGive++;
        const noun = String(item.story.params?.item ?? '');
        expect(noun, `fraction-wp t${tier} #${seed}: ${item.story.key} ${noun}`).not.toBe('i:fish');
        expect(noun, `fraction-wp t${tier} #${seed}: ${item.story.key} ${noun}`).not.toBe(
          'i:chicken',
        );
      }
      expect(shareGive, `fraction-wp t${tier} share/give stories`).toBeGreaterThan(100);
    }
  });
});
