// expr-choose-sign (Math plan Phase 9, B42, B78): choose + − × : so that `a ? b = c`
// holds (T1 small numbers, b ≤ 5; T2 to 100), or both signs of `a ? b ? c = d` (T3,
// usual order of operations). Every sign (pair) is tried, so exactly one is right;
// : is only right when it divides exactly, and no divisor is below 2.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { Misconception, ReasoningGenerator, ReasoningStep } from './reasoning-types';

const ID = 'expr-choose-sign';
const SIGNS = ['+', '−', '×', ':'] as const;
type Sign = (typeof SIGNS)[number];

const apply = (x: number, op: Sign, y: number): number =>
  op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;

const isProduct = (op: Sign): boolean => op === '×' || op === ':';

/** Exact value with × and : first; the partial results a child writes, in order. */
function evaluate(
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

const leftToRight = (nums: readonly number[], ops: readonly Sign[]): number =>
  ops.reduce((v, op, i) => apply(v, op, nums[i + 1] as number), nums[0] as number);

const allCombos = (blanks: number): Sign[][] =>
  blanks === 1 ? SIGNS.map((s) => [s]) : SIGNS.flatMap((s) => SIGNS.map((t) => [s, t]));

const near = (x: number, y: number): boolean => Math.abs(x - y) < 1e-9;
const whole = (v: number): boolean => Number.isInteger(v) && v >= 0 && v <= MAX_NUMBER;

function signStep(prompt: string, correct: Sign, tagOf: (s: Sign) => Misconception): ReasoningStep {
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

function operands(rng: Rng, tier: SkillTier, op: Sign): [number, number] {
  const b = tier === 1 ? randInt(rng, 2, 5) : randInt(rng, 2, 9);
  const top = tier === 1 ? 20 : MAX_NUMBER;
  if (op === ':') return [b * randInt(rng, 2, Math.floor(top / b)), b];
  if (op === '−') return [randInt(rng, b + 1, top), b];
  if (op === '×') return [randInt(rng, 2, Math.min(tier === 1 ? 10 : 50, Math.floor(top / b))), b];
  return [randInt(rng, 2, top - b), b];
}

function singleBlank(rng: Rng, tier: SkillTier) {
  for (let t = 0; t < 500; t++) {
    const op = pick(rng, SIGNS);
    const [a, b] = operands(rng, tier, op);
    const c = apply(a, op, b);
    if (!whole(c) || (tier === 1 && c > 50)) continue;
    if (allCombos(1).filter(([s]) => near(apply(a, s as Sign, b), c)).length !== 1) continue;
    return reasoningItem(ID, tier, ref('chooseSign', { text: `${a} ? ${b} = ${c}` }), [
      signStep('askSign', op, () => 'sign-mismatch'),
    ]);
  }
  return reasoningItem(ID, tier, ref('chooseSign', { text: '6 ? 3 = 18' }), [
    signStep('askSign', '×', () => 'sign-mismatch'),
  ]);
}

function twoBlanks(rng: Rng, tier: SkillTier) {
  let nums = [4, 5, 3];
  let ops: Sign[] = ['+', '×'];
  let target = 19;
  for (let t = 0; t < 1000; t++) {
    const tryNums = [randInt(rng, 2, 20), randInt(rng, 2, 9), randInt(rng, 2, 9)];
    const tryOps = [pick(rng, SIGNS), pick(rng, SIGNS)];
    const { value, parts } = evaluate(tryNums, tryOps);
    if (!whole(value) || !parts.every(whole)) continue;
    if (allCombos(2).filter((c) => near(evaluate(tryNums, c).value, value)).length !== 1) continue;
    [nums, ops, target] = [tryNums, tryOps, value];
    break;
  }
  const ltrAt = (k: number, s: Sign): boolean =>
    SIGNS.some((o) => near(leftToRight(nums, k === 0 ? [s, o] : [o, s]), target));
  const tag =
    (k: number) =>
    (s: Sign): Misconception =>
      ltrAt(k, s) ? 'left-to-right' : 'sign-mismatch';
  const text = `${nums[0]} ? ${nums[1]} ? ${nums[2]} = ${target}`;
  return reasoningItem(ID, tier, ref('chooseSignTwo', { text }), [
    signStep('askSignFirst', ops[0] as Sign, tag(0)),
    signStep('askSignSecond', ops[1] as Sign, tag(1)),
  ]);
}

export const exprChooseSign: ReasoningGenerator = (rng, tier) =>
  tier === 3 ? twoBlanks(rng, tier) : singleBlank(rng, tier);
