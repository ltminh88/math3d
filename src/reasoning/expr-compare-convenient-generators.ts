// Math plan Phase 9 forms inside the expression skills (B38, B40, B42): expr-order gains
// `compare-expr` (T2+: two expressions, < = >) and expr-brackets gains `convenient`
// (T2+: a + b + c or 2 × n × 5 where one pair makes a round number). The legacy item
// stays the other form. Every partial result stays within 0..100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { compareExpr } from './expr-compare-generators';
import { exprBrackets, exprOrder } from './expression-generators';
import { expressionChoiceStep, numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningItem } from './reasoning-types';

const ORDER_FORMS: readonly FormOption<'value' | 'compare-expr'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'compare-expr', minTier: 2 },
];
const BRACKET_FORMS: readonly FormOption<'value' | 'convenient'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'convenient', minTier: 2 },
];

/** Three terms where exactly one pair makes a round number; it sits apart from the start. */
function convenientTerms(rng: Rng): { terms: number[]; op: '+' | '×'; pair: [number, number] } {
  const apart = rng() < 0.5;
  if (rng() < 0.3) {
    const [x, y] = pick(rng, [
      [2, 5],
      [5, 2],
      [4, 5],
      [5, 4],
    ] as const);
    const n = pick(rng, x * y === 10 ? [3, 7, 9] : [3]);
    return apart
      ? { terms: [x, n, y], op: '×', pair: [0, 2] }
      : { terms: [n, x, y], op: '×', pair: [1, 2] };
  }
  for (let t = 0; t < 500; t++) {
    const round = 10 * randInt(rng, 1, 8);
    const p = randInt(rng, 2, round - 2);
    const q = round - p;
    const other = randInt(rng, 2, MAX_NUMBER - round);
    if (p % 10 === 0 || other % 10 === 0) continue;
    if ((other + p) % 10 === 0 || (other + q) % 10 === 0 || new Set([p, q, other]).size < 3)
      continue;
    return apart
      ? { terms: [p, other, q], op: '+', pair: [0, 2] }
      : { terms: [other, p, q], op: '+', pair: [1, 2] };
  }
  return { terms: [37, 26, 4], op: '+', pair: [1, 2] };
}

function convenient(rng: Rng, tier: SkillTier): ReasoningItem {
  const { terms, op, pair } = convenientTerms(rng);
  const [x, y, z] = terms as [number, number, number];
  const value = op === '+' ? x + y + z : x * y * z;
  const pairValue = op === '+' ? (terms[pair[0]] as number) + z : (terms[pair[0]] as number) * z;
  const g12 = `(${x} ${op} ${y}) ${op} ${z}`;
  const g23 = `${x} ${op} (${y} ${op} ${z})`;
  const g13 = `(${x} ${op} ${z}) ${op} ${y}`;
  const right = pair[0] === 0 ? g13 : g23;
  const wrong = [g12, pair[0] === 0 ? g23 : g13].map((v) => ({
    value: v,
    misconception: 'not-round-pair' as const,
  }));
  return reasoningItem(
    'expr-brackets',
    tier,
    ref('convenientCalc', { text: `${x} ${op} ${y} ${op} ${z}` }),
    [
      expressionChoiceStep(rng, ref('askConvenientWay'), right, wrong),
      numberStep(ref('askValue'), value),
    ],
    [pairValue, value],
  );
}

export const exprOrderWithForms: ReasoningGenerator = (rng, tier) =>
  pickForm(rng, tier, ORDER_FORMS) === 'compare-expr'
    ? compareExpr(rng, tier)
    : exprOrder(rng, tier);

export const exprBracketsWithForms: ReasoningGenerator = (rng, tier) =>
  pickForm(rng, tier, BRACKET_FORMS) === 'convenient'
    ? convenient(rng, tier)
    : exprBrackets(rng, tier);
