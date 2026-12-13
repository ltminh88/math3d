// The owner of a generated story follows its largest number: a named child
// holds at most 40 things, a collective owns more, with the nouns and the
// verbs that fit it. Every expectation here is written by hand, so a wrong
// row in the owner table cannot agree with itself. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import { fractionItemForSkill } from '../fractions/fraction-item-for-skill';
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { reasoningItemForSkill } from '../reasoning/reasoning-item-for-skill';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];
const CHILD_MAX = 40;

/** Vietnamese owner words: any of these in an English rendering is a leak.
 *  Proper names (Hùng, Lan, …) keep their spelling in English, so the check
 *  names the collective owners, not every diacritic. */
const VI_OWNER_WORDS =
  /Trường|Nhà|nhà|Chợ|Thư viện|thư viện|Cửa hàng|cửa hàng|Siêu thị|siêu thị|Vựa|vựa|Nông trại|nông trại|Lớp|lớp|Vườn|vườn|hàng xóm|bác Ba|\bKho\b|\bkho\b/;

const BUY = ['wpAddHave', 'wpTwoStepAdd', 'wpStartUnknownAdd', 'wpMissingAddendNeed'] as const;
const RESTOCK = [
  'wpAddHaveRestock',
  'wpTwoStepAddRestock',
  'wpStartUnknownAddRestock',
  'wpMissingAddendNeed',
] as const;

/** Story keys each verb family may tell (compare stories are checked apart). */
const STORY_KEYS = {
  handout: [...BUY, 'wpSubGiveHandout', 'wpTwoStepLeftHandout', 'wpStartUnknownSubHandout'],
  lend: [...BUY, 'wpSubGiveLend', 'wpTwoStepLeftLend', 'wpStartUnknownSubLend'],
  sell: [...RESTOCK, 'wpSubGiveSell', 'wpTwoStepLeftRestockSell', 'wpStartUnknownSubSell'],
  ship: [...RESTOCK, 'wpSubGiveOut', 'wpTwoStepLeftRestockOut', 'wpStartUnknownSubOut'],
  use: [...BUY, 'wpSubGiveUse', 'wpTwoStepLeftUse', 'wpStartUnknownSubUse'],
  harvest: [
    'wpAddHaveHarvest',
    'wpTwoStepAddHarvest',
    'wpStartUnknownAddHarvest',
    'wpSubGiveSell',
    'wpTwoStepLeftHarvest',
    'wpStartUnknownSubSell',
  ],
  produce: [
    'wpAddHaveProduce',
    'wpTwoStepAddProduce',
    'wpStartUnknownAddProduce',
    'wpSubGiveOut',
    'wpTwoStepLeftProduce',
    'wpStartUnknownSubOut',
  ],
} as const satisfies Record<string, readonly string[]>;

interface Expected {
  readonly min: number;
  readonly max: number;
  readonly items: readonly string[];
  readonly verbs: keyof typeof STORY_KEYS;
  readonly buys: boolean;
  readonly compares: boolean;
  /** How a story names the owner at the start of its first sentence. */
  readonly vi: string;
  readonly en: string;
}

const CLASS_ITEMS = ['i:notebook', 'i:pencil', 'i:book', 'i:eraser'];
const classRow = (vi: string, en: string): Expected => ({
  min: 41,
  max: 200,
  items: CLASS_ITEMS,
  verbs: 'handout',
  buys: true,
  compares: true,
  vi,
  en,
});
const row = (
  min: number,
  max: number,
  items: readonly string[],
  verbs: keyof typeof STORY_KEYS,
  vi: string,
  en: string,
  flags: { buys?: boolean; compares?: boolean } = {},
): Expected => ({ min, max, items, verbs, buys: true, compares: true, vi, en, ...flags });

const OWNERS: Readonly<Record<string, Expected>> = {
  'o:class_a': classRow('Lớp 3A', 'Class 3A'),
  'o:class_b': classRow('Lớp 3B', 'Class 3B'),
  'o:class_c': classRow('Lớp 3C', 'Class 3C'),
  'o:home': row(41, 100, ['i:riceKg'], 'use', 'Nhà em', 'My family', { compares: false }),
  'o:garden': row(
    41,
    200,
    ['i:apple', 'i:orange', 'i:mango', 'i:banana'],
    'harvest',
    'Nhà bác Ba',
    "Uncle Ba's family",
    { buys: false, compares: false },
  ),
  'o:school': row(201, 5000, ['i:book', 'i:notebook', 'i:pen'], 'handout', 'Trường', 'The school'),
  'o:library': row(201, 10000, ['i:book', 'i:story'], 'lend', 'Thư viện', 'The library'),
  'o:bookshop': row(
    201,
    10000,
    ['i:book', 'i:notebook', 'i:pen', 'i:eraser'],
    'sell',
    'Nhà sách',
    'The bookshop',
  ),
  'o:fruit_shop': row(
    201,
    5000,
    ['i:banana', 'i:mango', 'i:orange', 'i:apple'],
    'sell',
    'Cửa hàng trái cây',
    'The fruit shop',
  ),
  'o:supermarket': row(
    5001,
    50000,
    ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:candy'],
    'sell',
    'Siêu thị',
    'The supermarket',
  ),
  'o:warehouse': row(
    1000,
    100000,
    ['i:riceKg', 'i:sugarKg', 'i:noodleBox', 'i:milkBox'],
    'ship',
    'Kho',
    'The warehouse',
  ),
  'o:fruit_depot': row(
    1000,
    100000,
    ['i:mango', 'i:orange', 'i:apple'],
    'sell',
    'Vựa trái cây',
    'The fruit depot',
  ),
  'o:farm': row(
    1000,
    100000,
    ['i:mango', 'i:orange', 'i:apple'],
    'harvest',
    'Nông trại',
    'The farm',
    { buys: false },
  ),
  'o:factory': row(
    1000,
    100000,
    ['i:milkBox', 'i:waterBottle', 'i:cake', 'i:notebook'],
    'produce',
    'Nhà máy',
    'The factory',
    { buys: false },
  ),
};

/** Compare story: the first owner → the owner it is compared against. */
const COMPARE_PAIR: Readonly<Record<string, string>> = {
  'o:class_a': 'o:class_b',
  'o:class_b': 'o:class_c',
  'o:class_c': 'o:class_a',
  'o:school_a': 'o:school_b',
  'o:library_a': 'o:library_b',
  'o:bookshop_a': 'o:bookshop_b',
  'o:fruit_shop_a': 'o:fruit_shop_b',
  'o:supermarket_a': 'o:supermarket_b',
  'o:warehouse_a': 'o:warehouse_b',
  'o:fruit_depot_a': 'o:fruit_depot_b',
  'o:farm_a': 'o:farm_b',
  'o:factory_a': 'o:factory_b',
};

const START = ['a'] as const;
const NOW = ['c'] as const;

/** Story key → the params that say how much the owner HAS: what it starts
 *  with, both sides of a compare story, and the "now has / has left" amount
 *  of a start-unknown story. Amounts that move (bought, sold, lent, used,
 *  harvested) and totals reached later are not holdings. */
const HOLDINGS: Readonly<Record<string, readonly string[]>> = {
  wpAddHave: START,
  wpAddHaveHarvest: START,
  wpAddHaveProduce: START,
  wpSubGiveHandout: START,
  wpSubGiveLend: START,
  wpSubGiveSell: START,
  wpSubGiveOut: START,
  wpSubGiveUse: START,
  wpMissingAddend: START,
  wpTwoStepAdd: START,
  wpTwoStepAddHarvest: START,
  wpTwoStepAddProduce: START,
  wpTwoStepLeftHandout: START,
  wpTwoStepLeftLend: START,
  wpTwoStepLeftSell: START,
  wpTwoStepLeftOut: START,
  wpTwoStepLeftUse: START,
  wpTwoStepLeftHarvest: START,
  wpTwoStepLeftProduce: START,
  wpStartUnknownAdd: NOW,
  wpStartUnknownAddHarvest: NOW,
  wpStartUnknownAddProduce: NOW,
  wpStartUnknownSubHandout: NOW,
  wpStartUnknownSubLend: NOW,
  wpStartUnknownSubSell: NOW,
  wpStartUnknownSubOut: NOW,
  wpStartUnknownSubUse: NOW,
  wpCompare: ['a', 'b'],
  barModelPart: START,
  barModelTotal: START,
  wpAddHaveRestock: START,
  wpTwoStepAddRestock: START,
  wpTwoStepLeftRestockSell: START,
  wpTwoStepLeftRestockOut: START,
  wpStartUnknownAddRestock: NOW,
  wpMissingAddendNeed: START,
  barModelPartRestock: START,
  barModelTotalRestock: START,
};

/** Two-step story key → the step-1 question key it must ask. */
const STEP_ONE_ASK: Readonly<Record<string, string>> = {
  wpTwoStepAdd: 'askAfterFirstBuy',
  wpTwoStepLeft: 'askAfterBuy',
  wpTwoStepLeftOut: 'askAfterBuy',
  wpTwoStepLeftLend: 'askAfterBuy',
  wpTwoStepLeftHandout: 'askAfterBuy',
  wpTwoStepLeftSell: 'askAfterBuy',
  wpTwoStepLeftUse: 'askAfterBuy',
  wpTwoStepAddHarvest: 'askAfterFirstHarvest',
  wpTwoStepLeftHarvest: 'askAfterHarvest',
  wpTwoStepAddProduce: 'askAfterFirstProduce',
  wpTwoStepLeftProduce: 'askAfterProduce',
  wpTwoStepAddRestock: 'askAfterFirstRestock',
  wpTwoStepLeftRestockSell: 'askAfterRestock',
  wpTwoStepLeftRestockOut: 'askAfterRestock',
};

/** Sentence-start owner forms: each may only open a sentence. "Uncle Ba's
 *  family" reads the same in both places, so English has no form for it. */
const START_FORMS: Readonly<Record<Language, RegExp>> = {
  vi: /(?<!\p{L})(?:Lớp 3[ABC]|Nhà em|Nhà bác Ba|Trường|Thư viện|Nhà sách|Cửa hàng trái cây|Siêu thị|Kho|Vựa trái cây|Nông trại|Nhà máy)(?!\p{L})/gu,
  en: /\b(?:The (?:school|library|bookshop|fruit shop|supermarket|warehouse|fruit depot|farm|factory)|My family|Class 3[ABC]|(?:School|Library|Bookshop|Fruit shop|Supermarket|Warehouse|Fruit depot|Farm|Factory) [AB])\b/g,
};

/** Wording only a buyer may get: buying, or wanting to have more in all. */
const BUY_WORDS: Readonly<Record<Language, RegExp>> = {
  vi: /mua|muốn có|cần thêm/,
  en: /\bbuy|\bbought|purchase|wants to have|\bneed\b/,
};
const BUY_ONLY_KEYS = [
  ...BUY,
  'wpTwoStepLeft',
  'wpTwoStepLeftOut',
  'wpTwoStepLeftLend',
  'wpTwoStepLeftHandout',
  'wpTwoStepLeftSell',
  'wpTwoStepLeftUse',
  'barModelPart',
  'barModelTotal',
];

const TO_A_FRIEND: Readonly<Record<Language, RegExp>> = { vi: /cho bạn/, en: /to a friend/ };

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

const nameOf = (item: PracticeItem): string => String(item.story.params?.name ?? '');

/** Everything the child reads: the story, each question, each choice label. */
const textsOf = (item: PracticeItem): string[] => [
  renderArithmeticPrompt(item.story),
  ...item.steps.flatMap((s) => [
    renderArithmeticPrompt(s.prompt),
    ...('options' in s ? s.options.map((o) => renderArithmeticPrompt(o.label)) : []),
  ]),
];

/** Matches of `re` that do not open a sentence of `text`. */
const midSentence = (text: string, re: RegExp): string[] =>
  [...text.matchAll(re)]
    .filter((m) => m.index > 0 && !/[.?!] $/.test(text.slice(0, m.index)))
    .map((m) => m[0]);

const WP_SKILLS = ['add-sub-1000-wp', 'add-sub-10000-wp', 'add-sub-100000-wp'] as const;
const OWNER_SKILLS = [...WP_SKILLS, 'add-sub-bar-model-wp'] as const;

/** Runs `check` on every item of the sweep, rendered in `lang`. */
function sweep(
  id: string,
  lang: Language,
  check: (item: PracticeItem, where: string, texts: string[]) => void,
): void {
  setLanguage(lang);
  try {
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
        const texts = textsOf(item);
        check(item, `${id} t${tier} #${seed} ${lang}: ${texts.join(' | ')}`, texts);
      }
  } finally {
    setLanguage('vi');
  }
}

describe('owner-range realism', () => {
  for (const id of WP_SKILLS)
    it(`${id}: a named child holds at most 40, a collective owns by range`, () => {
      let named = 0;
      let collective = 0;
      for (const tier of TIERS) {
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const name = nameOf(item);
          const itemNoun = String(item.story.params?.item ?? '');
          const max = maxOf(item);
          const where = `${id} t${tier} #${seed} (${item.story.key} max ${max})`;
          const name2 = item.story.params?.name2;
          if (!name.startsWith('o:')) {
            named++;
            expect(max, `${where}: named child holds ${max}`).toBeLessThanOrEqual(CHILD_MAX);
            if (name2 !== undefined)
              expect(String(name2), `${where}: a child compared with ${name2}`).not.toMatch(/^o:/);
            continue;
          }
          collective++;
          const owner = OWNERS[ownerOf(name)];
          expect(owner, `${where}: unknown owner ${name}`).toBeDefined();
          if (!owner) continue;
          expect(max, `${where}: ${name} owns ${max}`).toBeGreaterThanOrEqual(owner.min);
          expect(max, `${where}: ${name} owns ${max}`).toBeLessThanOrEqual(owner.max);
          expect(owner.items, `${where}: ${name} holds ${itemNoun}`).toContain(itemNoun);
          if (item.story.key === 'wpCompare') {
            expect(owner.compares, `${where}: ${name} in a compare story`).toBe(true);
            expect(name2, `${where}: ${name} compared with ${name2}`).toBe(COMPARE_PAIR[name]);
            continue;
          }
          expect(name, `${where}: a compare form outside a compare story`).toBe(ownerOf(name));
          expect(STORY_KEYS[owner.verbs], `${where}: ${name} says ${item.story.key}`).toContain(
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

  it('every owner of the table owns stories, and compare stories reach every comparing owner', () => {
    const owning = new Set<string>();
    const comparing = new Set<string>();
    for (const id of OWNER_SKILLS)
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const name = nameOf(item);
          if (!name.startsWith('o:')) continue;
          (item.story.key === 'wpCompare' ? comparing : owning).add(ownerOf(name));
        }
    const all = Object.keys(OWNERS);
    expect([...owning].sort()).toEqual([...all].sort());
    expect([...comparing].sort()).toEqual(all.filter((o) => OWNERS[o]?.compares).sort());
  });

  // The family's largest number is at most 100 kg, which the sweeps almost
  // never draw, so its wording is pinned here word for word.
  it('a family uses its rice up and the garden family sells its fruit, in these words', () => {
    const home = { name: 'o:home', item: 'i:riceKg' };
    const garden = { name: 'o:garden', item: 'i:mango' };
    const wording: readonly (readonly [PromptRef, string, string])[] = [
      [
        { key: 'wpSubGiveUse', params: { ...home, a: 85, b: 30 } },
        'Nhà em có 85 kg gạo. Nhà em đã dùng 30 kg gạo.',
        'My family has 85 kg of rice. My family uses 30 kg of rice.',
      ],
      [
        { key: 'wpTwoStepLeftUse', params: { ...home, a: 40, b: 50, c: 25 } },
        'Nhà em có 40 kg gạo. Nhà em mua thêm 50 kg gạo, rồi dùng 25 kg gạo.',
        'My family has 40 kg of rice. My family buys 50 more kg of rice, then uses 25 kg of rice.',
      ],
      [
        { key: 'wpStartUnknownSubUse', params: { ...home, b: 30, c: 55 } },
        'Nhà em đã dùng 30 kg gạo, bây giờ còn 55 kg gạo.',
        'My family used 30 kg of rice and now has 55 kg of rice left.',
      ],
      [
        { key: 'askLeft', params: { name: 'o:home_mid', item: 'i:riceKg' } },
        'Hỏi nhà em còn lại bao nhiêu kg gạo?',
        'How many kg of rice does my family have left?',
      ],
      [
        { key: 'wpTwoStepLeftHarvest', params: { ...garden, a: 60, b: 90, c: 45 } },
        'Nhà bác Ba có 60 quả xoài. Nhà bác Ba thu hoạch thêm 90 quả xoài, rồi bán đi 45 quả xoài.',
        "Uncle Ba's family has 60 mangoes. Uncle Ba's family harvests 90 more mangoes, then sells 45 mangoes.",
      ],
      [
        { key: 'askFinalLeft', params: { name: 'o:garden_mid', item: 'i:mango' } },
        'Cuối cùng nhà bác Ba còn lại bao nhiêu quả xoài?',
        "In the end, how many mangoes does Uncle Ba's family have left?",
      ],
    ];
    try {
      for (const [prompt, vi, en] of wording) {
        setLanguage('vi');
        expect(renderArithmeticPrompt(prompt)).toBe(vi);
        setLanguage('en');
        expect(renderArithmeticPrompt(prompt)).toBe(en);
      }
    } finally {
      setLanguage('vi');
    }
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

  for (const id of OWNER_SKILLS)
    it(`${id}: the English story names the owner in English`, () => {
      sweep(id, 'en', (_item, where, texts) => {
        expect(texts.join(' '), where).not.toMatch(VI_OWNER_WORDS);
      });
    });

  for (const id of OWNER_SKILLS)
    for (const lang of ['vi', 'en'] as const)
      it(`${id} (${lang}): a story opens with its owner, whose sentence-start form never sits mid-sentence`, () => {
        sweep(id, lang, (item, where, texts) => {
          for (const text of texts) {
            expect(midSentence(text, START_FORMS[lang]), where).toEqual([]);
            for (const sentence of text.split(/(?<=[.?!]) /))
              expect(sentence, `${where}: a sentence opens in lower case`).not.toMatch(/^\p{Ll}/u);
          }
          const owner = OWNERS[nameOf(item)];
          if (owner) expect(texts[0]?.startsWith(`${owner[lang]} `), where).toBe(true);
        });
      });

  for (const id of OWNER_SKILLS)
    for (const lang of ['vi', 'en'] as const)
      it(`${id} (${lang}): an owner that never buys gets no buying story`, () => {
        let neverBuys = 0;
        sweep(id, lang, (item, where, texts) => {
          const owner = OWNERS[ownerOf(nameOf(item))];
          if (!owner || owner.buys) return;
          neverBuys++;
          expect(BUY_ONLY_KEYS, where).not.toContain(item.story.key);
          expect(texts.join(' '), where).not.toMatch(BUY_WORDS[lang]);
        });
        // A bar model always buys more, so it must meet no such owner at all.
        if (id === 'add-sub-bar-model-wp') expect(neverBuys).toBe(0);
        else expect(neverBuys, `${id} stories of owners that never buy`).toBeGreaterThan(0);
      });

  for (const id of OWNER_SKILLS)
    it(`${id}: what a collective is said to have is never below what such an owner holds`, () => {
      for (const tier of TIERS) {
        let collective = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          const name = nameOf(item);
          const owner = OWNERS[ownerOf(name)];
          if (!owner) continue;
          collective++;
          const where = `${id} t${tier} #${seed} (${item.story.key}) ${name}`;
          const holdings = HOLDINGS[item.story.key];
          expect(holdings, `${where}: no holdings listed for this story key`).toBeDefined();
          for (const param of holdings ?? []) {
            const held = Number(item.story.params?.[param]);
            expect(held, `${where} has ${param} = ${held}`).toBeGreaterThanOrEqual(owner.min);
          }
        }
        expect(collective, `${id} t${tier} collective stories`).toBeGreaterThan(0);
      }
    });

  for (const id of OWNER_SKILLS)
    for (const lang of ['vi', 'en'] as const)
      it(`${id} (${lang}): a collective never gives to a friend`, () => {
        sweep(id, lang, (item, where, texts) => {
          if (nameOf(item).startsWith('o:'))
            expect(texts.join(' '), where).not.toMatch(TO_A_FRIEND[lang]);
        });
      });

  it('add-sub-bar-model-wp: the owner follows the shared table and buys', () => {
    for (const tier of TIERS) {
      let collective = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = arithmeticItemForSkill('add-sub-bar-model-wp', mulberry32(seed), tier);
        const name = nameOf(item);
        const itemNoun = String(item.story.params?.item ?? '');
        const max = maxOf(item);
        const where = `bar-model t${tier} #${seed} (${item.story.key} max ${max})`;
        if (!name.startsWith('o:')) {
          expect(max, `${where}: named child holds ${max}`).toBeLessThanOrEqual(CHILD_MAX);
          continue;
        }
        collective++;
        const owner = OWNERS[name];
        expect(owner, `${where}: unknown owner ${name}`).toBeDefined();
        if (!owner) continue;
        expect(owner.buys, `${where}: ${name} owns a bar model but never buys`).toBe(true);
        expect(max, `${where}: ${name} owns ${max}`).toBeGreaterThanOrEqual(owner.min);
        expect(max, `${where}: ${name} owns ${max}`).toBeLessThanOrEqual(owner.max);
        expect(owner.items, `${where}: ${name} holds ${itemNoun}`).toContain(itemNoun);
      }
      expect(collective, `bar-model t${tier} collective stories`).toBeGreaterThan(0);
    }
  });

  /** What the second child of a two-child story holds, from the story params. */
  const SECOND_CHILD: Readonly<Record<string, (a: number, p: Record<string, number>) => number>> = {
    'wp-divide-then-add': (a, p) => a / Number(p.n),
    'wp-divide-then-sub': (a, p) => a / Number(p.n),
    'wp-times-then-sub': (a, p) => a * Number(p.n),
    'wp-more-less-then-total': (a, p) => a + Number(p.d),
  };

  for (const id of Object.keys(SECOND_CHILD))
    it(`${id}: both named children hold between 1 and 40`, () => {
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = reasoningItemForSkill(id, mulberry32(seed), tier);
          const p = item.story.params as Record<string, number>;
          const a = Number(p.a);
          const fewer = id === 'wp-more-less-then-total' && item.story.key.startsWith('wpLess');
          const other = fewer ? a - Number(p.d) : (SECOND_CHILD[id]?.(a, p) ?? Number.NaN);
          const where = `${id} t${tier} #${seed} (${item.story.key}): ${a} and ${other}`;
          for (const held of [a, other]) {
            expect(Number.isInteger(held), where).toBe(true);
            expect(held, where).toBeGreaterThanOrEqual(1);
            expect(held, where).toBeLessThanOrEqual(CHILD_MAX);
          }
          for (const s of item.steps)
            if (s.kind === 'number') expect(s.answer, where).toBeGreaterThan(0);
        }
    });

  // The class and the book are not a child's things; every other fraction
  // story counts what one child has, is given or packs.
  it('fraction-wp: the things of a named child number at most 40', () => {
    for (const tier of TIERS) {
      let childStories = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = fractionItemForSkill('fraction-wp', mulberry32(seed), tier);
        if (item.story.key === 'wpClass' || item.story.key === 'wpRead') continue;
        childStories++;
        expect(['wpShare', 'wpEat', 'wpGive', 'wpPack']).toContain(item.story.key);
        const count = Number(item.story.params?.count);
        const where = `fraction-wp t${tier} #${seed} (${item.story.key}): ${count}`;
        expect(count, where).toBeGreaterThanOrEqual(1);
        expect(count, where).toBeLessThanOrEqual(CHILD_MAX);
      }
      expect(childStories, `fraction-wp t${tier} child stories`).toBeGreaterThan(1000);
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
