// Large add/sub compare forms (Math plan Phase 2): compare two results
// (< = >) and pick the largest/smallest of 3–4 results, for the 4/5-digit
// skills. Both expressions use the skill's operation. Compare-results is
// equal on purpose 1 in 4 draws. Wrong signs name a bug when a bug value
// on either side would make that sign correct (the forgot-carry trap);
// pick-extreme distractors are bug values first, then the other
// expressions' results. The story shows the expressions; the choice
// options are the results (the child computes, then picks the extreme).
import { type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { optionsFrom } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, ReasoningGenerator } from '../reasoning/reasoning-types';
import { type AddSubBug, bugsFor } from './add-sub-bug-catalogue';
import { pickAddPair, pickSubPair } from './add-sub-pair-pickers';
import { arithmeticItem, ref } from './arithmetic-distractors';
import { RANGE_10000 } from './arithmetic-ranges';

type LargeOp = 'add' | 'sub';

const correctOf = (a: number, b: number, op: LargeOp): number => (op === 'add' ? a + b : a - b);

const pickPair = (rng: Rng, maxSum: number, op: LargeOp, tier: SkillTier): [number, number] =>
  op === 'add' ? pickAddPair(rng, maxSum, tier) : pickSubPair(rng, maxSum, tier);

type SignKey = 'cmpLt' | 'cmpEq' | 'cmpGt';

const signOf = (x: number, y: number): SignKey => (x < y ? 'cmpLt' : x === y ? 'cmpEq' : 'cmpGt');

/** A different pair with the same result, or null when sampling misses. */
const equalPair = (
  rng: Rng,
  maxSum: number,
  op: LargeOp,
  tier: SkillTier,
  a: number,
  b: number,
): [number, number] | null => {
  const result = correctOf(a, b, op);
  for (let t = 0; t < 50; t++) {
    const [c, d] = pickPair(rng, maxSum, op, tier);
    if (correctOf(c, d, op) === result && (c !== a || d !== b)) return [c, d];
  }
  // Shift 100 between the addends (add) or both terms (sub) — same result.
  const min = maxSum === RANGE_10000 ? 1000 : 10000;
  if (op === 'add') {
    if (b - 100 >= min) return [a + 100, b - 100];
    if (a - 100 >= min && a - 100 + b <= maxSum) return [a - 100, b + 100];
  } else {
    if (a + 100 <= maxSum) return [a + 100, b + 100];
    if (a - 100 >= min && b - 100 >= min) return [a - 100, b - 100];
  }
  return null;
};

/** "a ± b ☐ c ± d", choose < = >; equal on purpose 1 in 4 draws. */
export const compareResultsLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const [a, b] = pickPair(rng, maxSum, op, tier);
    let [c, d] = pickPair(rng, maxSum, op, tier);
    if (rng() < 0.25) {
      const eq = equalPair(rng, maxSum, op, tier, a, b);
      if (eq) [c, d] = eq;
    }
    const left = correctOf(a, b, op);
    const right = correctOf(c, d, op);
    const signKey = signOf(left, right);
    const sign = op === 'add' ? '+' : '−';
    const bugsLeft = bugsFor(a, b, sign).filter((f) => f.value <= maxSum);
    const bugsRight = bugsFor(c, d, sign).filter((f) => f.value <= maxSum);
    const bugForSign = (key: SignKey): AddSubBug | 'wrong-sign' => {
      for (const f of bugsLeft) if (signOf(f.value, right) === key) return f.bug;
      for (const f of bugsRight) if (signOf(left, f.value) === key) return f.bug;
      return 'wrong-sign';
    };
    const mk = (key: SignKey, i: number): ChoiceOption => {
      const base = { id: `o${i}`, label: ref(key), correct: key === signKey };
      if (key === signKey) return base;
      return { ...base, misconception: bugForSign(key) };
    };
    const options = shuffle(rng, [mk('cmpLt', 0), mk('cmpEq', 1), mk('cmpGt', 2)]);
    return arithmeticItem(skillId, tier, ref('compareResults', { a, op: sign, b, c, d }), [
      { kind: 'choice', prompt: ref('askCompareSign'), options },
    ]);
  };

/** 3 expressions at T2, 4 at T3; tap the largest (or smallest) result. */
export const pickExtremeLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const sign = op === 'add' ? '+' : '−';
    const n = tier === 3 ? 4 : 3;
    const exprs: string[] = [];
    const results: number[] = [];
    const bugCandidates: { value: number; misconception: AddSubBug }[] = [];
    const tryAdd = (a: number, b: number): void => {
      const result = correctOf(a, b, op);
      if (results.includes(result)) return;
      exprs.push(`${a} ${sign} ${b}`);
      results.push(result);
      for (const f of bugsFor(a, b, sign)) {
        if (f.value > maxSum || results.includes(f.value)) continue;
        if (bugCandidates.some((c) => c.value === f.value)) continue;
        bugCandidates.push({ value: f.value, misconception: f.bug });
      }
    };
    // Bounded like the other sampling loops (R239): 500 tries.
    for (let t = 0; t < 500 && exprs.length < n; t++) {
      const [a, b] = pickPair(rng, maxSum, op, tier);
      tryAdd(a, b);
    }
    // Fallback (never reached in practice — the pool has thousands of
    // pairs): fixed pairs with distinct results, ignoring the tier ladder.
    const min = maxSum === RANGE_10000 ? 1000 : 10000;
    for (let i = 0; exprs.length < n && i < n; i++) {
      if (op === 'add') tryAdd(min, min + i * min);
      else tryAdd((i + 2) * min, min);
    }
    const askMax = rng() < 0.5;
    const want = askMax ? Math.max(...results) : Math.min(...results);
    const others = results
      .filter((r) => r !== want)
      .map((value) => ({ value, misconception: 'near-miss' as const }));
    const options = optionsFrom(
      rng,
      want,
      [...bugCandidates, ...others],
      (v: number) => ref('num', { n: v }),
      4,
    );
    const [expr1 = '', expr2 = '', expr3 = '', expr4 = ''] = exprs;
    const story =
      n === 3
        ? ref('wpCompareLarge', { expr1, expr2, expr3 })
        : ref('pickExtreme4', { expr1, expr2, expr3, expr4 });
    return arithmeticItem(skillId, tier, story, [
      { kind: 'choice', prompt: ref(askMax ? 'askMaxResult' : 'askMinResult'), options },
    ]);
  };
