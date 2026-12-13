// The amounts of an add/sub word problem fit its owner and its story. A
// two-step story keeps every number at its skill's size and its tier's rule,
// with no fixed fallback story; no story leaves nothing or asks for 0; a
// collective moves, keeps at the end and differs by at least a tenth of the
// least it may hold, and never by under 10 — a fruit shop does not get 3
// oranges in, a library is not left with 1 book, two libraries are not 2 books
// apart; and a collective that got more started with no less than it holds.
// Every expectation is written by hand. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { oracleAddCarries, oracleSubBorrows } from './arithmetic-test-oracles';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];

/** The range of each word-problem skill and the smallest operand it uses. */
const WP_SKILLS: Readonly<Record<string, { readonly max: number; readonly min: number }>> = {
  'add-sub-1000-wp': { max: 1000, min: 10 },
  'add-sub-10000-wp': { max: 10000, min: 1000 },
  'add-sub-100000-wp': { max: 100000, min: 10000 },
};
const OWNER_SKILLS = [...Object.keys(WP_SKILLS), 'add-sub-bar-model-wp'];

/** The least a collective moves, keeps at the end or differs by: a tenth of
 *  the least it may hold (rounded up), never under 10. */
const FLOOR: Readonly<Record<string, number>> = {
  'o:class_a': 10,
  'o:class_b': 10,
  'o:class_c': 10,
  'o:home': 10,
  'o:garden': 10,
  'o:school': 21,
  'o:library': 21,
  'o:bookshop': 21,
  'o:fruit_shop': 21,
  'o:supermarket': 501,
  'o:warehouse': 100,
  'o:fruit_depot': 100,
  'o:farm': 100,
  'o:factory': 100,
};

/** The least a collective holds. */
const HOLDS_AT_LEAST: Readonly<Record<string, number>> = {
  'o:class_a': 41,
  'o:class_b': 41,
  'o:class_c': 41,
  'o:home': 41,
  'o:garden': 41,
  'o:school': 201,
  'o:library': 201,
  'o:bookshop': 201,
  'o:fruit_shop': 201,
  'o:supermarket': 5001,
  'o:warehouse': 1000,
  'o:fruit_depot': 1000,
  'o:farm': 1000,
  'o:factory': 1000,
};

type Param = (name: string) => number;

/** Story-key family → the amounts the story moves, what is left at the end,
 *  the difference of a compare story and the unknown part of a bar model. */
const AMOUNTS: readonly (readonly [prefix: string, amounts: (p: Param) => number[]])[] = [
  ['wpAddHave', (p) => [p('b')]],
  ['wpSubGive', (p) => [p('b'), p('a') - p('b')]],
  ['wpTwoStepAdd', (p) => [p('b'), p('c')]],
  ['wpTwoStepLeft', (p) => [p('b'), p('c'), p('a') + p('b') - p('c')]],
  ['wpStartUnknownAdd', (p) => [p('b')]],
  ['wpStartUnknownSub', (p) => [p('b'), p('c')]],
  ['wpMissingAddend', (p) => [p('c') - p('a')]],
  ['wpCompare', (p) => [p('a') - p('b')]],
  ['barModelPart', (p) => [p('total') - p('a')]],
  ['barModelTotal', (p) => [p('b')]],
];

const param =
  (item: PracticeItem): Param =>
  (name) =>
    Number(item.story.params?.[name]);

function amountsOf(item: PracticeItem): number[] {
  const rule = AMOUNTS.find(([prefix]) => item.story.key.startsWith(prefix));
  if (!rule) throw new Error(`no amount rule for ${item.story.key}`);
  return rule[1](param(item));
}

const answersOf = (item: PracticeItem): number[] =>
  item.steps.flatMap((s) => (s.kind === 'number' ? [s.answer] : []));

/** The owner row of a name param: compare stories name the _a/_b form. */
const ownerOf = (name: string): string =>
  name.startsWith('o:class_') ? name : name.replace(/_[ab]$/, '');

const textOf = (item: PracticeItem): string => JSON.stringify(item.story);

function sweep(id: string, check: (item: PracticeItem, where: string) => void): void {
  for (const tier of TIERS)
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
      check(item, `${id} t${tier} #${seed} ${textOf(item)}`);
    }
}

describe('word-problem amount realism', () => {
  for (const [id, range] of Object.entries(WP_SKILLS))
    it(`${id}: a two-step story keeps the skill's numbers and its tier's rule, never a fixed story`, () => {
      let twoStep = 0;
      sweep(id, (item, where) => {
        if (!item.story.key.startsWith('wpTwoStep')) return;
        twoStep++;
        const p = param(item);
        const [a, b, c] = [p('a'), p('b'), p('c')];
        expect([a, b, c], `${where}: the fixed fallback story`).not.toEqual([300, 100, 100]);
        for (const n of [a, b, c])
          expect(n, `${where}: below ${range.min}`).toBeGreaterThanOrEqual(range.min);
        const adds = item.story.key.startsWith('wpTwoStepAdd');
        const first = a + b;
        const final = adds ? first + c : first - c;
        expect(Math.max(first, final), `${where}: over ${range.max}`).toBeLessThanOrEqual(
          range.max,
        );
        const regroups =
          oracleAddCarries(a, b) + (adds ? oracleAddCarries(first, c) : oracleSubBorrows(first, c));
        if (item.tier === 2) expect(regroups, `${where}: tier 2 regroups`).toBe(0);
        else expect(regroups, `${where}: tier 3 never regroups`).toBeGreaterThanOrEqual(1);
      });
      expect(twoStep, `${id} two-step stories`).toBeGreaterThan(1000);
    });

  for (const id of OWNER_SKILLS)
    it(`${id}: no story leaves nothing, and no answer is 0`, () => {
      sweep(id, (item, where) => {
        for (const answer of answersOf(item)) expect(answer, where).toBeGreaterThanOrEqual(1);
        for (const amount of amountsOf(item)) expect(amount, where).toBeGreaterThanOrEqual(1);
      });
    });

  for (const id of OWNER_SKILLS)
    it(`${id}: a collective moves, keeps and differs by at least a tenth of what it holds`, () => {
      const owners = new Set<string>();
      sweep(id, (item, where) => {
        const name = String(item.story.params?.name ?? '');
        if (!name.startsWith('o:')) return;
        const owner = ownerOf(name);
        const floor = FLOOR[owner];
        expect(floor, `${where}: unknown owner ${owner}`).toBeDefined();
        owners.add(owner);
        for (const amount of amountsOf(item))
          expect(amount, `${where}: ${owner} deals in ${amount}`).toBeGreaterThanOrEqual(
            floor ?? 0,
          );
      });
      expect(owners.size, `${id} collective owners`).toBeGreaterThan(3);
    });

  // "Got b more, now has c" hides the start (c − b), but the answer shows it:
  // a library that buys 871 books and now has 920 started with 49.
  for (const id of Object.keys(WP_SKILLS))
    it(`${id}: a collective that got more started with no less than it holds`, () => {
      let stories = 0;
      sweep(id, (item, where) => {
        const name = String(item.story.params?.name ?? '');
        if (!item.story.key.startsWith('wpStartUnknownAdd') || !name.startsWith('o:')) return;
        stories++;
        const p = param(item);
        const start = p('c') - p('b');
        const least = HOLDS_AT_LEAST[ownerOf(name)];
        expect(least, `${where}: unknown owner ${name}`).toBeDefined();
        expect(start, `${where}: started with ${start}`).toBeGreaterThanOrEqual(least ?? 0);
      });
      expect(stories, `${id} collective start-unknown stories`).toBeGreaterThan(100);
    });
});
