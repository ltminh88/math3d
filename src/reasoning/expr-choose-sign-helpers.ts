// Shared sign/evaluation helpers for the expr-choose-sign generator (single blank
// and two blanks): the sign set, exact evaluation with × and : first, and the
// choice step + operand draw.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { Misconception, ReasoningStep } from './reasoning-types';

export const ID = 'expr-choose-sign';
export const SIGNS = ['+', '−', '×', ':'] as const;
export type Sign = (typeof SIGNS)[number];

export const apply = (x: number, op: Sign, y: number): number =>
  op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;

export const isProduct = (op: Sign): boolean => op === '×' || op === ':';

/** Exact value with × and : first; the partial results a child writes, in order. */
export function evaluate(
  nums: readonly number[],
  ops: readonly Sign[],
): { value: number; parts: number[] } {
  const [a, b, c] = nums as [number, number, number?];
  const [o1, o2] = ops as [Sign, Sign?];
  if (c === undefined || o2 === undefined) return { value: apply(a, o1, b), parts: [] };
  if (isProduct(o2) && !isProduct(o1)) {
    const right = apply(b, o2, c);
    return { value: apply(a, o1, right), parts: [right] };
  }
  const left = apply(a, o1, b);
  return { value: apply(left, o2, c), parts: [left] };
}

export const leftToRight = (nums: readonly number[], ops: readonly Sign[]): number =>
  ops.reduce((v, op, i) => apply(v, op, nums[i + 1] as number), nums[0] as number);

export const allCombos = (blanks: number): Sign[][] =>
  blanks === 1 ? SIGNS.map((s) => [s]) : SIGNS.flatMap((s) => SIGNS.map((t) => [s, t]));

export const near = (x: number, y: number): boolean => Math.abs(x - y) < 1e-9;
export const whole = (v: number): boolean => Number.isInteger(v) && v >= 0 && v <= MAX_NUMBER;

export function signStep(
  prompt: string,
  correct: Sign,
  tagOf: (s: Sign) => Misconception,
): ReasoningStep {
  return {
    kind: 'choice',
    prompt: ref(prompt),
    options: SIGNS.map((s, i) =>
      s === correct
        ? { id: `o${i}`, label: ref('expr', { text: s }), correct: true }
        : { id: `o${i}`, label: ref('expr', { text: s }), correct: false, misconception: tagOf(s) },
    ),
  };
}

export function operands(rng: Rng, tier: SkillTier, op: Sign): [number, number] {
  const b = tier === 1 ? randInt(rng, 2, 5) : randInt(rng, 2, 9);
  const top = tier === 1 ? 20 : MAX_NUMBER;
  if (op === ':') return [b * randInt(rng, 2, Math.floor(top / b)), b];
  if (op === '−') return [randInt(rng, b + 1, top), b];
  if (op === '×') return [randInt(rng, 2, Math.min(tier === 1 ? 10 : 50, Math.floor(top / b))), b];
  return [randInt(rng, 2, top - b), b];
}
