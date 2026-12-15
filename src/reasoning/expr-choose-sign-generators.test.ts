// expr-choose-sign (Math plan Phase 9, B42, B78): `a ? b = c` (T1–T2) and
// `a ? b ? c = d` (T3). Uniqueness is re-checked here by brute force over every sign
// (pair), with the usual order of operations and exact values.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { REASONING_SKILLS, reasoningItemForSkill } from './reasoning-item-for-skill';
import { evalExpr, numbersOfItem } from './reasoning-test-oracles';
import type { ReasoningItem, ReasoningStep } from './reasoning-types';

const ID = 'expr-choose-sign';
const SEEDS = 2000;
const SIGNS = ['+', '−', '×', ':'];

const draw = (seed: number, tier: SkillTier): ReasoningItem | undefined =>
  REASONING_SKILLS.includes(ID) ? reasoningItemForSkill(ID, mulberry32(seed), tier) : undefined;

function choiceOf(step: ReasoningStep | undefined): Extract<ReasoningStep, { kind: 'choice' }> {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step;
}
const signOf = (step: ReasoningStep | undefined): string =>
  String(choiceOf(step).options.find((o) => o.correct)?.label.params?.text);

/** Left-to-right value of `x o y o z` (the order-of-operations slip). */
function leftToRight(nums: number[], ops: string[]): number {
  let v = nums[0] as number;
  ops.forEach((op, i) => {
    const y = nums[i + 1] as number;
    v = op === '+' ? v + y : op === '−' ? v - y : op === '×' ? v * y : v / y;
  });
  return v;
}

function parse(item: ReasoningItem): { nums: number[]; target: number } {
  const [lhs, rhs] = String(item.story.params?.text).split(' = ');
  const nums = (lhs ?? '').split(' ? ').map(Number);
  return { nums, target: Number(rhs) };
}

function solutions(nums: number[], target: number): string[][] {
  const combos: string[][] =
    nums.length === 2 ? SIGNS.map((s) => [s]) : SIGNS.flatMap((s) => SIGNS.map((t) => [s, t]));
  return combos.filter((ops) => {
    const text = nums.map((n, i) => (i === 0 ? `${n}` : `${ops[i - 1]} ${n}`)).join(' ');
    return Math.abs(evalExpr(text) - target) < 1e-9;
  });
}

describe('expr-choose-sign', () => {
  it('is a reasoning skill', () => {
    expect(REASONING_SKILLS).toContain(ID);
  });

  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: exactly one sign choice makes the equation true`, () => {
      const correctSigns = new Set<string>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw(seed, tier);
        expect(item, `t${tier} #${seed}`).toBeDefined();
        if (!item) return;
        const where = `t${tier} #${seed} ${item.story.params?.text}`;
        // M1: the one-line story form carries the same `text` param as the bare form.
        const bare = tier === 3 ? 'chooseSignTwo' : 'chooseSign';
        expect(item.story.key === bare || item.story.key.startsWith(`${bare}Story`), where).toBe(
          true,
        );
        const { nums, target } = parse(item);
        expect(nums, where).toHaveLength(tier === 3 ? 3 : 2);
        for (const n of nums.slice(1))
          expect(n, `${where} no ×1, :1, :0`).toBeGreaterThanOrEqual(2);
        for (const v of numbersOfItem(item))
          expect(v >= 0 && v <= 100, `${where}: ${v}`).toBe(true);
        if (tier === 1) {
          // A multiplication story reads per-box ? boxes, so the box count
          // (capped at 20) is the second displayed number there.
          const mulStory = item.story.key === 'chooseSignStoryMul';
          expect(mulStory ? nums[1] : nums[0], where).toBeLessThanOrEqual(20);
          expect(mulStory ? nums[0] : nums[1], where).toBeLessThanOrEqual(5);
          expect(target, where).toBeLessThanOrEqual(50);
        }
        const sols = solutions(nums, target);
        expect(sols, `${where} unique`).toHaveLength(1);
        const chosen = item.steps.map(signOf);
        expect(chosen, where).toEqual(sols[0]);
        for (const s of chosen) correctSigns.add(s);
        let k = 0;
        const filled = String(item.story.params?.text).replace(/\?/g, () => chosen[k++] as string);
        const products = filled.match(/\d+ [×:] \d+/g) ?? [];
        for (const pr of products)
          expect(evalExpr(pr) >= 0 && evalExpr(pr) <= 100, where).toBe(true);
        for (const [k, step] of item.steps.entries()) {
          const c = choiceOf(step);
          expect(
            c.options.map((o) => o.label.params?.text),
            where,
          ).toEqual(SIGNS);
          for (const o of c.options.filter((x) => !x.correct)) {
            const ltr =
              tier === 3 &&
              SIGNS.some((other) => {
                const ops = k === 0 ? [o.label.params?.text, other] : [other, o.label.params?.text];
                return Math.abs(leftToRight(nums, ops as string[]) - target) < 1e-9;
              });
            expect(o.misconception, where).toBe(ltr ? 'left-to-right' : 'sign-mismatch');
          }
        }
      }
      expect([...correctSigns].sort(), `t${tier} every sign is an answer`).toEqual(
        [...SIGNS].sort(),
      );
    });

  it('T3 sometimes sets the left-to-right trap, and fingerprints stay wide', () => {
    let traps = 0;
    const prints = new Set<number>();
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = draw(seed, 3);
      if (!item) throw new Error('no item');
      prints.add(itemFingerprint(item));
      if (
        item.steps.some((s) => choiceOf(s).options.some((o) => o.misconception === 'left-to-right'))
      )
        traps++;
    }
    // Measured 41 / 2000: the trap is incidental (another sign pair that works left to right).
    expect(traps).toBeGreaterThan(SEEDS / 100);
    expect(prints.size).toBeGreaterThanOrEqual(1500);
  });

  it('T1 and T2 pools are wide and distinct from T3', () => {
    for (const tier of [1, 2] as SkillTier[]) {
      const prints = new Set<number>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw(seed, tier);
        if (item) prints.add(itemFingerprint(item));
      }
      expect(prints.size, `t${tier}`).toBeGreaterThanOrEqual(tier === 1 ? 150 : 600);
    }
  });
});
