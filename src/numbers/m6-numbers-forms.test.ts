// M6 numbers forms: the second situation of each skill is drawn at every tier,
// fingerprints are distinct per story key, every prompt renders fully in vi and
// en, the new stories show the numbers they ask about, and the two new logics
// (the reverse expansion, the named child rounding) hold their answers over
// 200 seeds per tier.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import { evalExpr } from '../reasoning/reasoning-test-oracles';
import type { PromptRef } from '../reasoning/reasoning-types';
import { numberItemForSkill } from './number-item-for-skill';
import { formatNumber } from './numbers-format';
import { renderNumbersPrompt } from './numbers-strings';
import { roundToOracle, stepValues } from './numbers-test-oracles';

afterEach(() => setLanguage('vi'));

const TIERS = [1, 2, 3] as SkillTier[];
const draw = (id: string, seed: number, tier: SkillTier) =>
  numberItemForSkill(id, mulberry32(seed), tier);

/** Every story key each M6 skill may draw, per tier (legacy + the new form). */
const KEYS: Readonly<Record<string, Readonly<Record<SkillTier, readonly string[]>>>> = {
  'num-compare-1000': {
    1: ['compare', 'compareBooks'],
    2: ['compare', 'compareBooks'],
    3: ['compareExpr', 'compareBooksExpr'],
  },
  'num-compare-10000': {
    1: ['compare', 'comparePop'],
    2: ['compare', 'compareSum', 'comparePop'],
    3: ['compare', 'compareSum', 'comparePop'],
  },
  'num-compare-100000': {
    1: ['compare', 'compareSeats'],
    2: ['compare', 'compareSeats'],
    3: ['compareExpr', 'missingDigitCompare', 'compareSeatsExpr'],
  },
  'num-sequence-1000': {
    1: ['sequence', 'sequenceHouses'],
    2: ['sequence', 'sequenceHouses'],
    3: ['sequenceTwoGaps', 'sequenceHousesTwoGaps'],
  },
  'num-expand-100000': {
    1: ['expandSum', 'expandReverse'],
    2: ['expandFill', 'expandReverse'],
    3: ['expandVerdict', 'digitRiddle', 'expandReverse'],
  },
  'round-which-place': {
    1: ['roundWhichPlace', 'roundWhichPlaceName'],
    2: ['roundWhichPlace', 'roundWhichPlaceName'],
    3: ['roundWhichPlace', 'roundWhichPlaceName'],
  },
  'num-order-100000': {
    1: ['orderAsc', 'orderDesc', 'maxMin', 'orderPopAsc', 'orderPopDesc', 'orderPopMaxMin'],
    2: ['orderAsc', 'orderDesc', 'orderPopAsc', 'orderPopDesc'],
    3: ['makeMaxMin', 'orderPopDigits'],
  },
  'num-neighbors-1000': {
    1: ['neighbors', 'neighborsPage'],
    2: ['neighbors', 'neighborsPage'],
    3: ['neighborsTrio', 'neighborsPageTrio'],
  },
};

/** Every prompt an item shows: the story, each step prompt, each option label. */
const promptsOf = (item: PracticeItem): PromptRef[] => [
  item.story,
  ...item.steps.flatMap((s) => {
    const out: PromptRef[] = [s.prompt];
    if (s.kind === 'choice' || s.kind === 'multi') out.push(...s.options.map((o) => o.label));
    if (s.kind === 'verdict') out.push(s.statement);
    return out;
  }),
];

/** Unrendered output: an unfilled {param} or a raw i: prefix. */
const UNRENDERED = /[{}]|\bi:[a-z]/;

const p = (i: PracticeItem, k: string) => Number(i.story.params?.[k]);

describe('M6 numbers forms', () => {
  it('tiers gate the forms; every form is drawn and fingerprints distinctly', {
    timeout: 30_000,
  }, () => {
    for (const [id, byTier] of Object.entries(KEYS))
      for (const tier of TIERS) {
        const keys = new Set<string>();
        const prints = new Map<string, Set<number>>();
        const firstByKey = new Map<string, PracticeItem>();
        for (let seed = 0; seed < 1000; seed++) {
          const item = draw(id, seed, tier);
          keys.add(item.story.key);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          prints.set(
            item.story.key,
            (prints.get(item.story.key) ?? new Set()).add(itemFingerprint(item)),
          );
        }
        expect([...keys].sort(), `${id} t${tier}`).toEqual([...byTier[tier]].sort());
        const firsts = [...firstByKey.values()].map(itemFingerprint);
        expect(new Set(firsts).size, `${id} t${tier}`).toBe(firsts.length);
        for (const [k, set] of prints) expect(set.size, `${id} t${tier} ${k}`).toBeGreaterThan(1);
      }
  });

  it('every prompt of every item renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of Object.keys(KEYS))
        for (const tier of TIERS)
          for (let seed = 0; seed < 40; seed++)
            for (const prompt of promptsOf(draw(id, seed, tier))) {
              const text = renderNumbersPrompt(prompt);
              expect(text, `${lang} ${id} ${prompt.key}`).not.toMatch(UNRENDERED);
              expect(text.length).toBeGreaterThan(0);
            }
    }
    setLanguage('vi');
  });

  it('the new stories show the numbers they ask about', () => {
    // Number params each new story key shows on screen (M1 lesson: the story must
    // show the expression/question, never hide it in the step alone).
    const SHOWN: Readonly<Record<string, readonly string[]>> = {
      compareBooks: ['a', 'b'],
      compareBooksExpr: ['a', 'expr'],
      comparePop: ['a', 'b'],
      compareSeats: ['a', 'b'],
      compareSeatsExpr: ['a', 'expr'],
      sequenceHouses: ['a', 'b', 'd'],
      sequenceHousesTwoGaps: ['a', 'c'],
      neighborsPage: ['n'],
      neighborsPageTrio: ['a', 'b'],
      orderPopAsc: ['list'],
      orderPopDesc: ['list'],
      orderPopMaxMin: ['list'],
      orderPopDigits: ['digits'],
      roundWhichPlaceName: ['n', 'r'],
      expandReverse: ['sum'],
    };
    for (const id of Object.keys(KEYS))
      for (const tier of TIERS)
        for (let seed = 0; seed < 200; seed++) {
          const item = draw(id, seed, tier);
          const shown = SHOWN[item.story.key];
          if (!shown) continue;
          const story = renderNumbersPrompt(item.story);
          for (const k of shown) {
            const raw = String(item.story.params?.[k]);
            // A list/digits/sum param shows as its formatted numbers; a plain
            // number param shows grouped SGK-style.
            const want =
              k === 'list' || k === 'digits'
                ? raw
                    .split(/[, ]+/)
                    .filter(Boolean)
                    .map((s) => formatNumber(Number(s)))
                : k === 'sum' || k === 'expr'
                  ? raw.split(' + ').map((s) => formatNumber(Number(s)))
                  : [formatNumber(Number(raw))];
            for (const n of want)
              expect(story, `${id} t${tier} #${seed} ${item.story.key} shows ${k}`).toContain(n);
          }
          if (item.story.key === 'roundWhichPlaceName') {
            const name = String(item.story.params?.name);
            expect(name.length).toBeGreaterThan(0);
            expect(story).toContain(name);
          }
        }
  });

  it('the two new logics hold their answers', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 200; seed++) {
        const rev = draw('num-expand-100000', seed, tier);
        if (rev.story.key === 'expandReverse')
          expect(stepValues(rev)).toEqual([evalExpr(String(rev.story.params?.sum))]);
        const round = draw('round-which-place', seed, tier);
        if (round.story.key === 'roundWhichPlaceName') {
          const step = round.steps[0];
          if (step?.kind !== 'choice') throw new Error('roundWhichPlaceName needs a choice step');
          const place = String(step.options.find((o) => o.correct)?.label.key).replace(
            /^item_/,
            '',
          );
          expect(roundToOracle(p(round, 'n'), place)).toBe(p(round, 'r'));
        }
      }
  });
});
