// The two-child stories of the reasoning word problems read like real life:
// each verb fits its noun (nobody uses up a fish or picks a chair); nobody
// eats in them, since their amounts reach 40; the question after a child uses
// or gives some away asks what that child has left, never what "the whole
// family" has; and both children hold 1–40 things, derived amounts included.
// Every expectation is written by hand. 2000 seeds × 3 tiers, vi + en.
import { describe, expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { PromptRef, ReasoningItem } from './reasoning-types';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];
const CHILD_MAX = 40;

/** Skill → what the second child holds, from the story params. */
const SECOND_CHILD: Readonly<Record<string, (p: (k: string) => number, key: string) => number>> = {
  'wp-times-then-sub': (p) => p('a') * p('n'),
  'wp-divide-then-sub': (p) => p('a') / p('n'),
  'wp-divide-then-add': (p) => p('a') / p('n'),
  'wp-more-less-then-total': (p, key) =>
    key.startsWith('wpLess') ? p('a') - p('d') : p('a') + p('d'),
  'wp-times-then-add': (p) => p('a') * p('n'),
};
const SKILLS = Object.keys(SECOND_CHILD);

/** Skill → the child the last question asks about: the one who used or gave some away. */
const LEFT_WITH: Readonly<Record<string, 'who1' | 'who2'>> = {
  'wp-times-then-sub': 'who2',
  'wp-divide-then-sub': 'who1',
};

/** The nouns, as each language renders them. */
const NOUNS: Readonly<Record<string, readonly [vi: string, en: string]>> = {
  'i:marble': ['viên bi', 'marbles'],
  'i:candy': ['cái kẹo', 'sweets'],
  'i:flower': ['bông hoa', 'flowers'],
  'i:book': ['quyển sách', 'books'],
  'i:apple': ['quả táo', 'apples'],
  'i:fish': ['con cá', 'fish'],
  'i:orange': ['quả cam', 'oranges'],
  'i:ball': ['quả bóng', 'balls'],
  'i:notebook': ['quyển vở', 'notebooks'],
  'i:pencil': ['cây bút chì', 'pencils'],
  'i:cake': ['cái bánh', 'cakes'],
  'i:banana': ['quả chuối', 'bananas'],
  'i:mango': ['quả xoài', 'mangoes'],
  'i:chicken': ['con gà', 'chickens'],
  'i:eraser': ['cục tẩy', 'erasers'],
  'i:crayon': ['cây bút sáp', 'crayons'],
  'i:chair': ['cái ghế', 'chairs'],
  'i:colouredPaper': ['tờ giấy màu', 'sheets of coloured paper'],
};

/** A Vietnamese verb → the nouns it may take. */
const VERB_NOUNS: readonly (readonly [RegExp, readonly string[]])[] = [
  [/hái được/, ['i:apple', 'i:orange', 'i:flower', 'i:mango', 'i:banana']],
  [/làm được/, ['i:cake', 'i:candy']],
  [/kê được|cất đi/, ['i:chair']],
  [/xếp được/, ['i:pencil', 'i:notebook', 'i:book']],
  // Only what a child really uses up: an eraser lasts for months.
  [/dùng/, ['i:notebook', 'i:pencil', 'i:crayon', 'i:colouredPaper']],
  // Children give away things, never animals.
  [
    /(?<!\p{L})(?:cho|tặng|biếu|góp)(?!\p{L})/u,
    Object.keys(NOUNS).filter((n) => !/fish|chicken/.test(n)),
  ],
];

const EATING: Readonly<Record<Language, RegExp>> = {
  vi: /(?<!\p{L})ăn(?!\p{L})/u,
  en: /\b(?:eat|eats|ate|eaten|eating)\b/i,
};

function textsOf(item: ReasoningItem, lang: Language): string[] {
  setLanguage(lang);
  try {
    const prompts: PromptRef[] = [
      item.story,
      ...item.steps.flatMap((s) => [
        s.prompt,
        ...('options' in s ? s.options.map((o) => o.label) : []),
      ]),
    ];
    return prompts.map(renderPrompt);
  } finally {
    setLanguage('vi');
  }
}

function sweep(check: (id: string, item: ReasoningItem, where: string) => void): void {
  for (const id of SKILLS)
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = reasoningItemForSkill(id, mulberry32(seed), tier);
        check(id, item, `${id} t${tier} #${seed} ${textsOf(item, 'vi').join(' | ')}`);
      }
}

describe('two-child word-problem realism', () => {
  it('nobody eats in these stories, in either language', () => {
    sweep((_id, item, where) => {
      for (const lang of ['vi', 'en'] as const)
        expect(textsOf(item, lang).join(' | '), `${where} (${lang})`).not.toMatch(EATING[lang]);
    });
  });

  it('every verb fits its noun', () => {
    sweep((_id, item, where) => {
      const story = textsOf(item, 'vi')[0] ?? '';
      const noun = String(item.story.params?.item);
      expect(NOUNS[noun], `${where}: unknown noun ${noun}`).toBeDefined();
      for (const [verb, nouns] of VERB_NOUNS)
        if (verb.test(story)) expect(nouns, `${where}: ${verb} ${noun}`).toContain(noun);
    });
  });

  it('a child uses up notebooks, pencils, crayons and coloured paper, and each of them', () => {
    const used = new Set<string>();
    sweep((_id, item) => {
      if (/dùng/.test(textsOf(item, 'vi')[0] ?? '')) used.add(String(item.story.params?.item));
    });
    expect([...used].sort()).toEqual(['i:colouredPaper', 'i:crayon', 'i:notebook', 'i:pencil']);
  });

  it('the last question asks what the child who used or gave some away has left', () => {
    let asked = 0;
    sweep((id, item, where) => {
      const vi = textsOf(item, 'vi');
      expect(vi.join(' | '), where).not.toMatch(/[Cc]ả nhà/);
      const who = LEFT_WITH[id];
      if (!who) return;
      asked++;
      const name = String(item.story.params?.[who]);
      const [nounVi, nounEn] = NOUNS[String(item.story.params?.item)] ?? ['?', '?'];
      // Chairs a child set out are not the child's own: ask how many are still out.
      if (item.story.key.endsWith('Chairs')) {
        expect(vi.at(-1), where).toBe(`Hỏi ${name} còn bao nhiêu ${nounVi} chưa cất?`);
        expect(textsOf(item, 'en').at(-1), where).toBe(
          `How many ${nounEn} has ${name} not put away yet?`,
        );
        return;
      }
      expect(vi.at(-1), where).toBe(`Hỏi ${name} còn lại bao nhiêu ${nounVi}?`);
      expect(textsOf(item, 'en').at(-1), where).toBe(`How many ${nounEn} does ${name} have left?`);
    });
    expect(asked).toBe(2 * TIERS.length * SEEDS);
  });

  it('both children hold between 1 and 40 things', () => {
    sweep((id, item, where) => {
      const p = (k: string) => Number(item.story.params?.[k]);
      const second = SECOND_CHILD[id]?.(p, item.story.key) ?? Number.NaN;
      for (const held of [p('a'), second]) {
        expect(Number.isInteger(held), `${where}: ${held}`).toBe(true);
        expect(held, where).toBeGreaterThanOrEqual(1);
        expect(held, where).toBeLessThanOrEqual(CHILD_MAX);
      }
    });
  });
});
