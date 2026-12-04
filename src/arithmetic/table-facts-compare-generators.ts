// table-facts-compare forms (Math plan Phase 8, B4/B10/B12): compare two table
// facts (< = >), pick every fact above or below a round threshold, and pick the
// multiplication with a given product. Facts come from the tier's tables.
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { optionsFrom } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, Misconception } from '../reasoning/reasoning-types';
import { arithmeticItem, ref } from './arithmetic-distractors';
import {
  allMulFacts,
  mulFact,
  pickMulFact,
  pickTableFact,
  type TableFact,
} from './table-fact-pickers';

const ID = 'table-facts-compare';

type SignKey = 'cmpLt' | 'cmpEq' | 'cmpGt';

const signOf = (x: number, y: number): SignKey => (x < y ? 'cmpLt' : x === y ? 'cmpEq' : 'cmpGt');

const equalPairs = (tier: SkillTier): [TableFact, TableFact][] => {
  const facts = allMulFacts(tier);
  return facts.flatMap((f) =>
    facts
      .filter((g) => g.value === f.value && g.expr !== f.expr)
      .map((g): [TableFact, TableFact] => [f, g]),
  );
};

/** "3 × 4 ? 2 × 6": equal on purpose 1 in 4 draws; from T2 a side may be a division.
 *  The wrong sign a child gets by comparing only the first numbers is tagged. */
export function compareTwo(rng: Rng, tier: SkillTier): PracticeItem {
  const withDiv = tier >= 2;
  let left = pickTableFact(rng, tier, withDiv);
  let right = pickTableFact(rng, tier, withDiv);
  if (rng() < 0.25) [left, right] = pick(rng, equalPairs(tier));
  for (let t = 0; t < 20 && right.expr === left.expr; t++)
    right = pickTableFact(rng, tier, withDiv);
  const correct = signOf(left.value, right.value);
  const naive = signOf(left.first, right.first);
  const options: ChoiceOption[] = (['cmpLt', 'cmpEq', 'cmpGt'] as const).map((key, i) =>
    key === correct
      ? { id: `o${i}`, label: ref(key), correct: true }
      : {
          id: `o${i}`,
          label: ref(key),
          correct: false,
          misconception: key === naive ? 'compare-factors' : 'wrong-sign',
        },
  );
  return arithmeticItem(ID, tier, ref('tableCompare', { left: left.expr, right: right.expr }), [
    { kind: 'choice', prompt: ref('askCompareSign'), options: shuffle(rng, options) },
  ]);
}

const drawDistinct = (rng: Rng, tier: SkillTier): TableFact[] => {
  const facts: TableFact[] = [];
  for (let t = 0; t < 200 && facts.length < 4; t++) {
    const f = pickMulFact(rng, tier);
    if (!facts.some((g) => g.value === f.value)) facts.push(f);
  }
  return facts;
};

const SPACED: readonly TableFact[] = [mulFact(2, 3), mulFact(2, 6), mulFact(5, 4), mulFact(5, 8)];

/** The roundest whole number strictly between lo and hi (tens, then fives, then ones). */
function roundBetween(lo: number, hi: number): number {
  for (const u of [10, 5, 1]) {
    const x = Math.floor((hi - 1) / u) * u;
    if (x > lo) return x;
  }
  return hi - 1;
}

/** Four facts with different results; exactly two pass "greater than x" (or "less
 *  than x"), and x is never one of the results. */
export function filterThreshold(rng: Rng, tier: SkillTier): PracticeItem {
  let facts = drawDistinct(rng, tier);
  const middleGap = (fs: TableFact[]) => {
    const v = fs.map((f) => f.value).sort((a, b) => a - b);
    return fs.length === 4 ? (v[2] as number) - (v[1] as number) : 0;
  };
  for (let t = 0; t < 20 && middleGap(facts) < 2; t++) facts = drawDistinct(rng, tier);
  if (middleGap(facts) < 2) facts = [...SPACED];
  const sorted = facts.map((f) => f.value).sort((a, b) => a - b);
  const x = roundBetween(sorted[1] as number, sorted[2] as number);
  const greater = rng() < 0.5;
  const options: ChoiceOption[] = facts.map((f) => {
    const correct = greater ? f.value > x : f.value < x;
    return {
      id: f.expr,
      label: ref('filterExpr', { expr: f.expr }),
      correct,
      ...(correct ? {} : { misconception: 'near-miss' as const }),
    };
  });
  const [e1, e2, e3, e4] = facts.map((f) => f.expr);
  return arithmeticItem(
    ID,
    tier,
    ref('filterThresholdStory', {
      expr1: e1 ?? '',
      expr2: e2 ?? '',
      expr3: e3 ?? '',
      expr4: e4 ?? '',
    }),
    [{ kind: 'multi', prompt: ref(greater ? 'filterGreater' : 'filterSmaller', { x }), options }],
  );
}

interface Pair {
  readonly a: number;
  readonly b: number;
}

const inTable = (n: number): boolean => n >= 2 && n <= 10;

/** "Which multiplication has the product p?": the wrong pairs are one factor off
 *  (near-miss) or two numbers that ADD up to p (sum-not-product); no two options
 *  are the same pair in swapped order. */
export function factorPair(rng: Rng, tier: SkillTier): PracticeItem {
  const f = pickMulFact(rng, tier);
  const a = f.first;
  const b = f.value / a;
  const p = f.value;
  const sums: Pair[] = [];
  for (let x = 2; x <= 10; x++) {
    const y = p - x;
    if (y >= x && inTable(y) && x * y !== p) sums.push({ a: x, b: y });
  }
  const offs: Pair[] = shuffle(rng, [
    { a: a - 1, b },
    { a: a + 1, b },
    { a, b: b - 1 },
    { a, b: b + 1 },
  ]);
  const far: Pair[] = [
    { a: a + 2, b },
    { a, b: b + 2 },
    { a: a - 2, b },
    { a, b: b - 2 },
  ];
  const wrong = (pairs: Pair[], misconception: Misconception) =>
    pairs
      .filter((q) => inTable(q.a) && inTable(q.b) && q.a * q.b !== p)
      .map((value) => ({ value, misconception }));
  const candidates = [
    ...(sums.length > 0 ? wrong([pick(rng, sums)], 'sum-not-product') : []),
    ...wrong(offs, 'near-miss'),
    ...wrong(far, 'near-miss'),
  ];
  const pairKey = (q: Pair): string => [q.a, q.b].sort((x, y) => x - y).join('×');
  const unique = candidates.filter(
    (c, i) => candidates.findIndex((d) => pairKey(d.value) === pairKey(c.value)) === i,
  );
  const options = optionsFrom(rng, { a, b }, unique, (q: Pair) => ref('mulPair', { ...q }), 4);
  return arithmeticItem(ID, tier, ref('factorPairStory', { p }), [
    { kind: 'choice', prompt: ref('askFactorPair'), options },
  ]);
}
