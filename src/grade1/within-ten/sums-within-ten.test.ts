// The questions of the stages that ask a sum without a picture: what they may ask at which step,
// how seldom a zero comes, and that the answer the game takes is the right one.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import type { Grade1Item } from '../grade1-item';
import { grade1ItemForSkill } from '../grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1-words';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const deal = (id: string, tier: SkillTier): readonly Grade1Item[] =>
  SEEDS.map((seed) => grade1ItemForSkill(id, mulberry32(seed), tier));
const written = (ref: PromptRef): string => renderGrade1Prompt(ref);

/** "4 + 3", "9 − 2" or "7". */
function worthOf(side: string): number {
  const [first, sign, second] = side.trim().split(' ');
  if (sign === undefined) return Number(first);
  return sign === '+' ? Number(first) + Number(second) : Number(first) - Number(second);
}

/** Every number in the words of a question or an answer. */
const numbersIn = (...words: readonly string[]): readonly number[] =>
  (words.join(' ').match(/-?\d+/g) ?? []).map(Number);

/** The question with its answer in the place of the question mark. */
function solved(item: Grade1Item): { left: string; right: number; hasZero: boolean } {
  const step = item.steps[0];
  if (step?.kind !== 'number') throw new Error('a number is asked');
  const [left, right] = written(item.story).replace('?', String(step.answer)).split(' = ');
  const hasZero = numbersIn(left as string, right as string).includes(0);
  return { left: left as string, right: Number(right), hasZero };
}

afterEach(() => setLanguage('vi'));

describe.each([
  ['g1-add-within-10', '+'],
  ['g1-take-within-10', '−'],
])('%s', (id, sign) => {
  it.each(TIERS)('takes the right answer and stays between 0 and 10 at step %i', (tier) => {
    for (const item of deal(id, tier)) {
      const { left, right } = solved(item);
      const where = `${written(item.story)} -> ${left}`;
      expect(left, where).toContain(` ${sign} `);
      expect(worthOf(left), where).toBe(right);
      for (const n of numbersIn(left, String(right))) {
        expect(n, where).toBeGreaterThanOrEqual(0);
        expect(n, where).toBeLessThanOrEqual(10);
      }
    }
  });

  it('asks for the result first, and for a missing number only later', () => {
    const missing = (item: Grade1Item): boolean => !written(item.story).endsWith('= ?');
    expect(deal(id, 1).filter(missing)).toEqual([]);
    const share = (tier: SkillTier): number => deal(id, tier).filter(missing).length / SEEDS.length;
    expect(share(2)).toBeGreaterThan(0.35);
    expect(share(2)).toBeLessThan(0.65);
    expect(share(3)).toBeGreaterThan(0.75);
  });

  it.each(TIERS)('has a zero in at most one question of eight at step %i', (tier) => {
    const zeros = deal(id, tier).filter((item) => solved(item).hasZero).length;
    expect(zeros).toBeGreaterThan(0);
    expect(zeros).toBeLessThanOrEqual(SEEDS.length / 8);
  });

  it('never tells a child to hold up, fold or count nothing', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const hints = TIERS.flatMap((tier) => deal(id, tier)).flatMap((item) => item.hints.flat());
      const nothing = hints
        .map(written)
        .filter((hint) => /\b0 (ngón|bước|số|more|down|fingers|steps)/.test(hint));
      expect(new Set(nothing)).toEqual(new Set());
    }
  });

  it('asks each of the 45 sums without a zero', () => {
    const sums = new Set(
      deal(id, 1)
        .map(solved)
        .filter(({ hasZero }) => !hasZero)
        .map(({ left }) => left),
    );
    expect(sums.size).toBe(45);
  });
});

describe('g1-compare-sums', () => {
  const SIGNS = ['>', '<', '='];

  it.each(TIERS)('takes the sign that is true, always in the same order, at step %i', (tier) => {
    const given = new Map(SIGNS.map((sign) => [sign, 0]));
    for (const item of deal('g1-compare-sums', tier)) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('a sign is chosen');
      expect(step.options.map((o) => written(o.label))).toEqual(SIGNS);
      const [left, right] = written(item.story).split(' … ').map(worthOf) as [number, number];
      const right_ = left > right ? '>' : left < right ? '<' : '=';
      expect(written(step.options.find((o) => o.correct)?.label as PromptRef)).toBe(right_);
      expect(Math.abs(left - right), written(item.story)).toBeLessThanOrEqual(2);
      for (const n of numbersIn(written(item.story))) {
        expect(n, written(item.story)).toBeGreaterThanOrEqual(1);
        expect(n, written(item.story)).toBeLessThanOrEqual(10);
      }
      given.set(right_, (given.get(right_) ?? 0) + 1);
    }
    for (const [sign, times] of given) expect(times, sign).toBeGreaterThan(SEEDS.length / 5);
  });

  it('has a sum on one side first, on both sides later', () => {
    const sums = (item: Grade1Item): number => (written(item.story).match(/[+−]/g) ?? []).length;
    expect(new Set(deal('g1-compare-sums', 1).map(sums))).toEqual(new Set([1]));
    expect(new Set(deal('g1-compare-sums', 3).map(sums))).toEqual(new Set([2]));
  });

  it('never writes the same sum on both sides', () => {
    for (const item of TIERS.flatMap((tier) => deal('g1-compare-sums', tier))) {
      const [left, right] = written(item.story).split(' … ');
      expect(left).not.toBe(right);
    }
  });
});

describe('g1-match-sums', () => {
  it.each(TIERS)(
    'joins three sums with what they come to, each fitting one, at step %i',
    (tier) => {
      for (const item of deal('g1-match-sums', tier)) {
        const step = item.steps[0];
        if (step?.kind !== 'match') throw new Error('sums are joined');
        expect(step.left.length).toBe(3);
        const left = step.left.map((side) => worthOf(written(side)));
        const right = step.right.map((side) => worthOf(written(side.label)));
        expect(new Set(left).size, written(item.story)).toBe(3);
        expect(left.map((_, i) => right[step.pairs[i] as number])).toEqual(left);
        const all = [...step.left, ...step.right.map((o) => o.label)].map(written);
        expect(new Set(all).size).toBe(6);
        expect(Math.min(...numbersIn(...all)), all.join(', ')).toBeGreaterThanOrEqual(1);
        expect(Math.max(...numbersIn(...all)), all.join(', ')).toBeLessThanOrEqual(10);
      }
    },
  );

  it('has the results on the right first, then other sums', () => {
    const rights = (tier: SkillTier): readonly string[] =>
      deal('g1-match-sums', tier).flatMap((item) => {
        const step = item.steps[0];
        return step?.kind === 'match' ? step.right.map((o) => written(o.label)) : [];
      });
    expect(rights(1).every((side) => /^\d+$/.test(side))).toBe(true);
    expect(rights(3).every((side) => / [+−] /.test(side))).toBe(true);
  });

  it('does not only have pairs that stand side by side already', () => {
    const inOrder = deal('g1-match-sums', 1).filter((item) => {
      const step = item.steps[0];
      return step?.kind === 'match' && step.pairs.every((to, from) => to === from);
    });
    expect(inOrder.length).toBe(0);
  });
});
