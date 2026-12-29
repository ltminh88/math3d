// The two new skills solved from the words the child reads, in both
// languages: the test parses the printed question and the printed buttons
// and never looks at a key or a parameter. The hint table is written by
// hand, one concrete question of each form with both hint lines.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemSignature } from '../../practice/item-fingerprint';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { greatestLeast } from './greatest-least';
import { twoSigns } from './two-signs';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const apply = (a: number, sign: string, b: number): number => (sign === '+' ? a + b : a - b);

const printed = (item: Grade1Item): { story: string; buttons: string[] } => {
  const step = item.steps[0];
  return {
    story: renderGrade1Prompt(item.story),
    buttons: step?.kind === 'choice' ? step.options.map((o) => renderGrade1Prompt(o.label)) : [],
  };
};

function solveTwoSigns(item: Grade1Item): void {
  const { story, buttons } = printed(item);
  const step = item.steps[0];
  const plain = /^(\d+) ([+−]) (\d+) ([+−]) (\d+) = \?$/.exec(story);
  const missing = /^(\d+) ([+−]) (\d+) ([+−]) \? = (\d+)$/.exec(story);
  const compare = /^(\d+) ([+−]) (\d+) ([+−]) (\d+) … (\d+)$/.exec(story);
  if (plain) {
    const [, a, first, b, second, c] = plain;
    const value = apply(apply(Number(a), first as string, Number(b)), second as string, Number(c));
    if (step?.kind !== 'number') throw new Error(story);
    expect(step.answer, story).toBe(value);
  } else if (missing) {
    const [, a, first, b, second, d] = missing;
    if (step?.kind !== 'number') throw new Error(story);
    const value = apply(
      apply(Number(a), first as string, Number(b)),
      second as string,
      step.answer,
    );
    expect(value, story).toBe(Number(d));
  } else if (compare) {
    const [, a, first, b, second, c, d] = compare;
    const value = apply(apply(Number(a), first as string, Number(b)), second as string, Number(c));
    const sign = value > Number(d) ? '>' : value < Number(d) ? '<' : '=';
    if (step?.kind !== 'choice') throw new Error(story);
    expect(
      buttons.filter((_, i) => step.options[i]?.correct),
      story,
    ).toEqual([sign]);
    expect(Number(d), story).not.toBe(0);
  } else throw new Error(`unreadable question: ${story}`);
}

function solveGreatest(item: Grade1Item): void {
  const { story, buttons } = printed(item);
  const greatest = /lớn nhất|biggest/.test(story);
  const least = /bé nhất|smallest/.test(story);
  expect(greatest !== least, story).toBe(true);
  const values = buttons.map((button) => {
    const sum = /^(\d+) ([+−]) (\d+)$/.exec(button);
    return sum ? apply(Number(sum[1]), sum[2] as string, Number(sum[3])) : Number(button);
  });
  const extreme = greatest ? Math.max(...values) : Math.min(...values);
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error(story);
  expect(
    buttons.filter((_, i) => step.options[i]?.correct),
    story,
  ).toEqual([buttons[values.indexOf(extreme)]]);
  expect(
    values.filter((v) => v === extreme),
    story,
  ).toHaveLength(1);
  // Rare exactly when a zero stands on a button or a sum comes to zero.
  const zeroSeen = values.includes(0) || buttons.some((button) => /(^| )0($| )/.test(button));
  expect(item.rare === true, story).toBe(zeroSeen);
}

describe('solved from the printed words', () => {
  it('two signs and greatest-least, both languages, every tier', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const tier of TIERS) {
        const rngA = mulberry32(31000 + tier);
        const rngB = mulberry32(32000 + tier);
        for (let i = 0; i < 500; i++) {
          solveTwoSigns(twoSigns(rngA, tier));
          solveGreatest(greatestLeast(rngB, tier));
        }
      }
    }
    setLanguage('vi');
  });

  it('signatures count the different printed questions, buttons shuffled or not', () => {
    setLanguage('vi');
    for (const generate of [twoSigns, greatestLeast])
      for (const tier of TIERS) {
        const signatures = new Set<string>();
        const printedQuestions = new Set<string>();
        for (let seed = 1; seed <= 2000; seed++) {
          const item = generate(mulberry32(seed * 7 + tier), tier);
          signatures.add(itemSignature(item));
          const { story, buttons } = printed(item);
          printedQuestions.add(`${story}|${[...buttons].sort().join('|')}`);
          const step = item.steps[0];
          if (step?.kind === 'choice') {
            const shuffled = {
              ...item,
              steps: [{ ...step, options: [...step.options].reverse() }],
            };
            expect(itemSignature(shuffled)).toBe(itemSignature(item));
          }
        }
        expect(signatures.size).toBe(printedQuestions.size);
      }
  });
});

// One concrete question of each form, both hint lines written by hand.
const HINTS: readonly {
  readonly form: string;
  readonly find: (item: Grade1Item) => boolean;
  readonly generate: typeof twoSigns;
  readonly tier: SkillTier;
  readonly vi: (item: Grade1Item) => string[];
  readonly en: (item: Grade1Item) => string[];
}[] = [
  {
    form: 'two signs',
    find: (item) => item.story.key === 'twoSigns',
    generate: twoSigns,
    tier: 2,
    vi: (item) => {
      const p = item.story.params ?? {};
      return [`Tính ${p.a} ${p.first} ${p.b} trước nhé.`, `Rồi tính tiếp với ${p.c} nhé.`];
    },
    en: (item) => {
      const p = item.story.params ?? {};
      return [`Work out ${p.a} ${p.first} ${p.b} first.`, `Then go on with ${p.c}.`];
    },
  },
  {
    form: 'comparison',
    find: (item) => item.story.key === 'twoSignsCompare',
    generate: twoSigns,
    tier: 3,
    vi: (item) => {
      const p = item.story.params ?? {};
      return [
        `Tính ${p.a} ${p.first} ${p.b} trước nhé.`,
        `Rồi tính tiếp với ${p.c}, rồi so với ${p.d} nhé.`,
      ];
    },
    en: (item) => {
      const p = item.story.params ?? {};
      return [
        `Work out ${p.a} ${p.first} ${p.b} first.`,
        `Then go on with ${p.c}, and compare with ${p.d}.`,
      ];
    },
  },
  {
    form: 'missing, adding',
    find: (item) => item.story.key === 'twoSignsMissing' && item.story.params?.second === '+',
    generate: twoSigns,
    tier: 3,
    vi: (item) => {
      const p = item.story.params ?? {};
      return [
        `Tính ${p.a} ${p.first} ${p.b} trước nhé.`,
        `Rồi hỏi: cộng thêm mấy thì được ${p.d}?`,
      ];
    },
    en: (item) => {
      const p = item.story.params ?? {};
      return [`Work out ${p.a} ${p.first} ${p.b} first.`, `Then ask: add how many to get ${p.d}?`];
    },
  },
  {
    form: 'missing, taking away',
    find: (item) => item.story.key === 'twoSignsMissing' && item.story.params?.second === '−',
    generate: twoSigns,
    tier: 3,
    vi: (item) => {
      const p = item.story.params ?? {};
      return [`Tính ${p.a} ${p.first} ${p.b} trước nhé.`, `Rồi hỏi: bớt đi mấy thì còn ${p.d}?`];
    },
    en: (item) => {
      const p = item.story.params ?? {};
      return [
        `Work out ${p.a} ${p.first} ${p.b} first.`,
        `Then ask: take away how many to leave ${p.d}?`,
      ];
    },
  },
  {
    form: 'biggest number',
    find: (item) => item.story.key === 'whichGreatest',
    generate: greatestLeast,
    tier: 1,
    vi: () => ['Nhìn từng số một nhé.', 'Đếm từ bé đến lớn: số gặp sau cùng là số lớn nhất.'],
    en: () => [
      'Look at each number in turn.',
      'Count up from the smallest: the last number you meet is biggest.',
    ],
  },
  {
    form: 'smallest number',
    find: (item) => item.story.key === 'whichLeast',
    generate: greatestLeast,
    tier: 1,
    vi: () => ['Nhìn từng số một nhé.', 'Đếm từ bé đến lớn: số gặp đầu tiên là số bé nhất.'],
    en: () => [
      'Look at each number in turn.',
      'Count up from the smallest: the first number you meet is smallest.',
    ],
  },
  {
    form: 'biggest sum',
    find: (item) => item.story.key === 'whichSumGreatest',
    generate: greatestLeast,
    tier: 3,
    vi: () => [
      'Tính kết quả từng phép tính trước nhé.',
      'Tính từng kết quả, rồi so sánh các kết quả với nhau.',
    ],
    en: () => ['Work out each sum first.', 'Work out each answer, then compare the answers.'],
  },
  {
    form: 'smallest sum',
    find: (item) => item.story.key === 'whichSumLeast',
    generate: greatestLeast,
    tier: 3,
    vi: () => [
      'Tính kết quả từng phép tính trước nhé.',
      'Tính từng kết quả, rồi so sánh các kết quả với nhau.',
    ],
    en: () => ['Work out each sum first.', 'Work out each answer, then compare the answers.'],
  },
];

describe('the hand-written hint table', () => {
  it('both lines of every form, both languages', () => {
    for (const row of HINTS) {
      const rng = mulberry32(99);
      let seen = 0;
      let unequal = 0;
      for (let draws = 0; seen < 500 && draws < 20000; draws++) {
        const item = row.generate(rng, row.tier);
        if (!row.find(item)) continue;
        seen++;
        const p = item.story.params ?? {};
        if (p.d !== undefined && p.c !== undefined) {
          const left = apply(
            apply(Number(p.a), String(p.first), Number(p.b)),
            String(p.second),
            Number(p.c),
          );
          if (left !== Number(p.d)) unequal++;
        }
        for (const language of ['vi', 'en'] as const) {
          setLanguage(language);
          const hints = (item.hints?.[0] ?? []).map((hint) => renderGrade1Prompt(hint));
          expect(hints, `${row.form} ${language}`).toEqual(row[language](item));
        }
      }
      expect(seen, row.form).toBe(500);
      if (row.form === 'comparison') expect(unequal, row.form).toBeGreaterThan(0);
    }
    setLanguage('vi');
  });
});
