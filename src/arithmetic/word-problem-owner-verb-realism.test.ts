// An owner gets more by its own verb. A shop, a supermarket, a warehouse and
// a fruit depot get their goods in ("nhập thêm", "gets … more"); a class, a
// school, a library and a family buy them ("mua thêm", "buys … more"). A
// collective that needs more "cần có đủ" and is asked what it must buy or get
// in; only a named child "muốn có tất cả". Every expectation is written by
// hand. 2000 seeds × 3 tiers, Vietnamese and English.
import { describe, expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { PromptRef } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];
const SKILLS = ['add-sub-1000-wp', 'add-sub-10000-wp', 'add-sub-100000-wp', 'add-sub-bar-model-wp'];

const RESTOCKS = ['o:bookshop', 'o:fruit_shop', 'o:supermarket', 'o:warehouse', 'o:fruit_depot'];
const BUYS = ['o:class_a', 'o:class_b', 'o:class_c', 'o:school', 'o:library', 'o:home'];

type Verb = 'restock' | 'buy';

/** What each verb says, per language: any mention of the verb, the story
 *  sentence that gets more, and the step questions that follow it. */
const WORDS: Readonly<Record<Verb, Readonly<Record<Language, Readonly<Record<string, RegExp>>>>>> =
  {
    restock: {
      vi: {
        any: /nhập/,
        gets: /nhập thêm \d/,
        afterOne: /^Sau khi nhập thêm, /,
        afterFirst: /^Sau lần nhập thứ nhất, /,
        need: /^Hỏi .+ cần nhập thêm bao nhiêu .+\?$/,
        bar: /^Phần nhập thêm$/,
      },
      en: {
        any: /\bgets?\b|\bgot\b|\bstock\b|\bbrought in\b/,
        gets: /\bgets [\d  ]+ more\b|\bgot [\d  ]+ more\b/,
        afterOne: /^After new stock comes in, /,
        afterFirst: /^After the first stock comes in, /,
        need: /^How many more .+ does .+ need to get\?$/,
        bar: /^The part brought in$/,
      },
    },
    buy: {
      vi: {
        any: /(?<!\p{L})mua(?!\p{L})/u,
        gets: /mua thêm \d/,
        afterOne: /^Sau khi mua thêm, /,
        afterFirst: /^Sau lần mua thứ nhất, /,
        need: /^Hỏi .+ cần mua thêm bao nhiêu .+\?$/,
        bar: /^Phần mua thêm$/,
      },
      en: {
        any: /\b(?:buy|buys|bought|buying|purchase)\b/,
        gets: /\bbuys [\d  ]+ more\b|\bbought [\d  ]+ more\b/,
        afterOne: /^After buying more, /,
        afterFirst: /^After the first purchase, /,
        need: /^How many more .+ does .+ need to buy\?$/,
        bar: /^The part bought more$/,
      },
    },
  };

const render = (prompt: PromptRef, lang: Language): string => {
  setLanguage(lang);
  try {
    return renderArithmeticPrompt(prompt);
  } finally {
    setLanguage('vi');
  }
};

/** The story, the step questions and the choice labels, rendered in `lang`. */
function textsOf(item: PracticeItem, lang: Language) {
  return {
    story: render(item.story, lang),
    asks: item.steps.map((s) => render(s.prompt, lang)),
    labels: item.steps.flatMap((s) =>
      'options' in s ? s.options.map((o) => render(o.label, lang)) : [],
    ),
  };
}

function sweep(check: (item: PracticeItem, where: string) => void): void {
  for (const id of SKILLS)
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
        check(item, `${id} t${tier} #${seed} ${render(item.story, 'vi')}`);
      }
}

const verbOf = (name: string): Verb | undefined =>
  RESTOCKS.includes(name) ? 'restock' : BUYS.includes(name) ? 'buy' : undefined;

/** Checks every text of a story whose owner gets more by `verb`. */
function checkVerb(item: PracticeItem, verb: Verb, lang: Language, where: string): void {
  const words = WORDS[verb][lang];
  const other = WORDS[verb === 'restock' ? 'buy' : 'restock'][lang];
  const { story, asks, labels } = textsOf(item, lang);
  const all = [story, ...asks, ...labels].join(' | ');
  const key = item.story.key;
  expect(all, `${where}: ${lang} says the other verb`).not.toMatch(other.any ?? /$^/);
  const has = (re: RegExp | undefined, text: string | undefined, what: string) =>
    expect(text, `${where}: ${lang} ${what}`).toMatch(re ?? /$^/);
  if (/^(wpAddHave|wpTwoStep|wpStartUnknownAdd|barModelTotal)/.test(key))
    has(words.gets, story, 'story gets more');
  if (key.startsWith('wpTwoStepAdd')) has(words.afterFirst, asks[0], 'step 1');
  if (key.startsWith('wpTwoStepLeft')) has(words.afterOne, asks[0], 'step 1');
  if (key.startsWith('barModelPart')) has(words.afterOne, story.split('. ')[1], 'bar story');
  if (key.startsWith('barModel'))
    expect(
      labels.filter((l) => (words.bar ?? /$^/).test(l)),
      `${where}: ${lang} bar`,
    ).toHaveLength(1);
  if (key.startsWith('wpMissingAddend')) has(words.need, asks[0], 'need ask');
}

describe('word-problem owner verbs', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`(${lang}) a shop, a supermarket, a warehouse and a fruit depot get goods in; others buy`, () => {
      const seen = { restock: 0, buy: 0 };
      sweep((item, where) => {
        const verb = verbOf(String(item.story.params?.name ?? ''));
        if (!verb) return;
        seen[verb]++;
        checkVerb(item, verb, lang, where);
      });
      expect(seen.restock, 'restocking stories').toBeGreaterThan(1000);
      expect(seen.buy, 'buying stories').toBeGreaterThan(1000);
    });

  it('a collective needs more in all and is asked what to buy or get in; a child wants more', () => {
    let collective = 0;
    sweep((item, where) => {
      if (!item.story.key.startsWith('wpMissingAddend')) return;
      const name = String(item.story.params?.name ?? '');
      const vi = textsOf(item, 'vi');
      const en = textsOf(item, 'en');
      if (name.startsWith('o:')) {
        collective++;
        expect(vi.story, where).toMatch(/^.+ có [\d  ]+ .+\. .+ cần có đủ [\d  ]+ .+\.$/);
        expect(en.story, where).toMatch(/^.+ has [\d  ]+ .+\. .+ needs [\d  ]+ .+ in all\.$/);
        expect(`${vi.story} ${vi.asks.join(' ')}`, where).not.toMatch(/muốn/);
        expect(`${en.story} ${en.asks.join(' ')}`, where).not.toMatch(/\bwants?\b/);
        return;
      }
      expect(vi.story, where).toMatch(/ muốn có tất cả [\d  ]+ .+\.$/);
      expect(vi.asks[0], where).toMatch(/^Hỏi .+ cần thêm bao nhiêu .+\?$/);
      expect(en.story, where).toMatch(/ wants to have [\d  ]+ .+ in all\.$/);
      expect(en.asks[0], where).toMatch(/^How many more .+ does .+ need\?$/);
    });
    expect(collective, 'collective missing-addend stories').toBeGreaterThan(500);
    // These skills almost never draw a missing addend small enough for a
    // named child, so the child's words are pinned here.
    const child = { name: 'Lan', item: 'i:marble' };
    const story: PromptRef = { key: 'wpMissingAddend', params: { ...child, a: 12, c: 30 } };
    const need: PromptRef = { key: 'askNeedMore', params: child };
    expect(render(story, 'vi')).toBe('Lan có 12 viên bi. Lan muốn có tất cả 30 viên bi.');
    expect(render(need, 'vi')).toBe('Hỏi Lan cần thêm bao nhiêu viên bi?');
    expect(render(story, 'en')).toBe('Lan has 12 marbles. Lan wants to have 30 marbles in all.');
    expect(render(need, 'en')).toBe('How many more marbles does Lan need?');
  });

  // A word-for-word pin of each restocking sentence and question.
  it('a restocking owner says these words', () => {
    const shop = { name: 'o:bookshop', item: 'i:pen' };
    const store = { name: 'o:warehouse', item: 'i:riceKg' };
    const ask = (key: string, params: PromptRef['params'] = {}): PromptRef => ({ key, params });
    const wording: readonly (readonly [PromptRef, string, string])[] = [
      [
        ask('wpAddHaveRestock', { ...shop, a: 450, b: 120 }),
        'Nhà sách có 450 cái bút. Nhà sách nhập thêm 120 cái bút.',
        'The bookshop has 450 pens. The bookshop gets 120 more pens.',
      ],
      [
        ask('wpTwoStepAddRestock', { ...shop, a: 320, b: 150, c: 210 }),
        'Nhà sách có 320 cái bút. Nhà sách nhập thêm 150 cái bút, rồi nhập thêm 210 cái bút.',
        'The bookshop has 320 pens. The bookshop gets 150 more pens, then gets 210 more pens.',
      ],
      [
        ask('wpTwoStepLeftRestockSell', { ...shop, a: 517, b: 331, c: 248 }),
        'Nhà sách có 517 cái bút. Nhà sách nhập thêm 331 cái bút, rồi bán đi 248 cái bút.',
        'The bookshop has 517 pens. The bookshop gets 331 more pens, then sells 248 pens.',
      ],
      [
        ask('wpTwoStepLeftRestockOut', { ...store, a: 3200, b: 1500, c: 2100 }),
        'Kho có 3 200 kg gạo. Kho nhập thêm 1 500 kg gạo, rồi xuất đi 2 100 kg gạo.',
        'The warehouse has 3 200 kg of rice. The warehouse gets 1 500 more kg of rice, then ships out 2 100 kg of rice.',
      ],
      [
        ask('wpStartUnknownAddRestock', { ...shop, b: 140, c: 600 }),
        'Nhà sách nhập thêm 140 cái bút, bây giờ có 600 cái bút.',
        'The bookshop got 140 more pens and now has 600 pens.',
      ],
      [
        ask('askAfterRestock', { name: 'o:bookshop_mid', item: 'i:pen' }),
        'Sau khi nhập thêm, nhà sách có tất cả bao nhiêu cái bút?',
        'After new stock comes in, how many pens does the bookshop have in all?',
      ],
      [
        ask('askAfterFirstRestock', { name: 'o:bookshop_mid', item: 'i:pen' }),
        'Sau lần nhập thứ nhất, nhà sách có tất cả bao nhiêu cái bút?',
        'After the first stock comes in, how many pens does the bookshop have in all?',
      ],
      [
        ask('wpMissingAddendNeed', { ...shop, a: 450, c: 600 }),
        'Nhà sách có 450 cái bút. Nhà sách cần có đủ 600 cái bút.',
        'The bookshop has 450 pens. The bookshop needs 600 pens in all.',
      ],
      [
        ask('askNeedRestock', { name: 'o:bookshop_mid', item: 'i:pen' }),
        'Hỏi nhà sách cần nhập thêm bao nhiêu cái bút?',
        'How many more pens does the bookshop need to get?',
      ],
      [
        ask('askNeedBuy', { name: 'o:school_mid', item: 'i:notebook' }),
        'Hỏi trường cần mua thêm bao nhiêu quyển vở?',
        'How many more notebooks does the school need to buy?',
      ],
      [
        ask('barModelPartRestock', { ...shop, nameMid: 'o:bookshop_mid', a: 450, total: 600 }),
        'Nhà sách có 450 cái bút. Sau khi nhập thêm, nhà sách có tất cả 600 cái bút.',
        'The bookshop has 450 pens. After new stock comes in, the bookshop has 600 pens in all.',
      ],
      [
        ask('barModelTotalRestock', { ...shop, a: 450, b: 120 }),
        'Nhà sách có 450 cái bút. Nhà sách nhập thêm 120 cái bút.',
        'The bookshop has 450 pens. The bookshop gets 120 more pens.',
      ],
      [ask('barPartRestocked'), 'Phần nhập thêm', 'The part brought in'],
    ];
    const plain = (text: string) => text.replace(/ /g, ' ');
    for (const [prompt, vi, en] of wording) {
      expect(plain(render(prompt, 'vi'))).toBe(vi);
      expect(plain(render(prompt, 'en'))).toBe(en);
    }
  });
});
