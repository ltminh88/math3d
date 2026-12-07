// M6 realism (R333): every number a new M6 story shows is believable for what it
// counts — NUMBER_CONTEXTS is the source of truth, and 500 draws per skill per
// tier never leave it. A compare story never compares a number with itself, and
// a rounding story always names the child doing the rounding.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { evalExpr } from '../reasoning/reasoning-test-oracles';
import { NUMBER_CONTEXTS, type NumberTier } from './number-contexts';
import { numberItemForSkill } from './number-item-for-skill';
import { rangeOfSkill } from './numbers-ranges';
import { stepValues } from './numbers-test-oracles';

const SKILLS = [
  'num-compare-1000',
  'num-compare-10000',
  'num-compare-100000',
  'num-sequence-1000',
  'num-expand-100000',
  'round-which-place',
  'num-order-100000',
  'num-neighbors-1000',
] as const;
const TIERS = [1, 2, 3] as SkillTier[];
const SEEDS = 500;

/** The new story key → the object it counts and the number tier of that object. */
const CONTEXT: Readonly<Record<string, { object: string; tier: NumberTier }>> = {
  compareBooks: { object: 'books', tier: 1000 },
  compareBooksExpr: { object: 'books', tier: 1000 },
  comparePop: { object: 'communePeople', tier: 10000 },
  compareSeats: { object: 'stadiumSeats', tier: 100000 },
  compareSeatsExpr: { object: 'stadiumSeats', tier: 100000 },
  sequenceHouses: { object: 'houseNumbers', tier: 1000 },
  sequenceHousesTwoGaps: { object: 'houseNumbers', tier: 1000 },
  neighborsPage: { object: 'bookPages', tier: 1000 },
  neighborsPageTrio: { object: 'bookPages', tier: 1000 },
  orderPopAsc: { object: 'districtPopulation', tier: 100000 },
  orderPopDesc: { object: 'districtPopulation', tier: 100000 },
  orderPopMaxMin: { object: 'districtPopulation', tier: 100000 },
  orderPopDigits: { object: 'districtPopulation', tier: 100000 },
};

const p = (i: { story: { params?: Record<string, unknown> } }, k: string) =>
  Number(i.story.params?.[k]);

describe('M6 numbers realism', () => {
  it('500 draws per skill per tier never leave the realistic range', () => {
    for (const id of SKILLS)
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = numberItemForSkill(id, mulberry32(seed), tier);
          const ctx = CONTEXT[item.story.key];
          if (!ctx) continue;
          const range = NUMBER_CONTEXTS[ctx.object]?.[ctx.tier];
          if (!range) throw new Error(`no NUMBER_CONTEXTS range for ${ctx.object} ${ctx.tier}`);
          const [min, max] = range;
          const where = `${id} t${tier} #${seed} ${item.story.key}`;
          // Plain number params, the comma list of populations, and the numbers
          // built from the digit cards all stay inside the range.
          for (const k of ['a', 'b', 'c', 'd', 'n']) {
            const v = item.story.params?.[k];
            if (typeof v === 'number') expect(v, `${where} ${k}`).toBeGreaterThanOrEqual(min);
            if (typeof v === 'number') expect(v, `${where} ${k}`).toBeLessThanOrEqual(max);
          }
          const list = String(item.story.params?.list ?? '');
          for (const s of list.split(', ').filter(Boolean)) {
            const v = Number(s);
            expect(v, `${where} list`).toBeGreaterThanOrEqual(min);
            expect(v, `${where} list`).toBeLessThanOrEqual(max);
          }
          if (item.story.key === 'orderPopDigits')
            for (const v of stepValues(item)) {
              expect(v, `${where} built`).toBeGreaterThanOrEqual(min);
              expect(v, `${where} built`).toBeLessThanOrEqual(max);
            }
        }
  });

  it('compare stories never compare a number with itself', () => {
    for (const id of ['num-compare-1000', 'num-compare-10000', 'num-compare-100000'] as const)
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = numberItemForSkill(id, mulberry32(seed), tier);
          if (!item.story.key.startsWith('compare')) continue;
          if (
            item.story.key === 'compareExpr' ||
            item.story.key === 'compareSum' ||
            item.story.key === 'compareBooksExpr' ||
            item.story.key === 'compareSeatsExpr'
          )
            continue;
          expect(p(item, 'a'), `${id} t${tier} #${seed}`).not.toBe(p(item, 'b'));
        }
  });

  it('the rounding story names the child and stays in the skill range', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = numberItemForSkill('round-which-place', mulberry32(seed), tier);
        if (item.story.key !== 'roundWhichPlaceName') continue;
        const name = String(item.story.params?.name);
        expect(name.length, `t${tier} #${seed}`).toBeGreaterThan(0);
        const range = rangeOfSkill('round-which-place');
        expect(p(item, 'n')).toBeGreaterThanOrEqual(100);
        expect(p(item, 'n')).toBeLessThanOrEqual(range);
        expect(p(item, 'r')).toBeGreaterThanOrEqual(0);
        expect(p(item, 'r')).toBeLessThanOrEqual(range);
      }
  });

  it('the reverse expansion asks about a 5-digit number', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = numberItemForSkill('num-expand-100000', mulberry32(seed), tier);
        if (item.story.key !== 'expandReverse') continue;
        const n = evalExpr(String(item.story.params?.sum));
        expect(n).toBeGreaterThanOrEqual(10000);
        expect(n).toBeLessThanOrEqual(99999);
      }
  });
});
