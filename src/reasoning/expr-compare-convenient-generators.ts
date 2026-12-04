// Math plan Phase 9 forms inside the expression skills (B38, B40, B42): expr-order gains
// `compare-expr` (T2+: two expressions, < = >) and expr-brackets gains `convenient`
// (T2+: a + b + c or 2 × n × 5 where one pair makes a round number). The legacy item
// stays the other form. Every partial result stays within 0..100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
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

interface Side {
  text: string;
  value: number;
  /** Value read strictly left to right, brackets ignored (the order slip). */
  ltr: number;
}

const SIGNS = ['<', '=', '>'] as const;
const signOf = (x: number, y: number): (typeof SIGNS)[number] =>
  x < y ? '<' : x === y ? '=' : '>';

/** One order expression: a + b × c, a − b × c, b × c − a or ab : b + d. */
function orderSide(rng: Rng): Side {
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 2, 9);
  const bc = b * c;
  const shape = randInt(rng, 0, 3);
  if (shape === 0) {
    const a = randInt(rng, 1, MAX_NUMBER - bc);
    return { text: `${a} + ${b} × ${c}`, value: a + bc, ltr: (a + b) * c };
  }
  if (shape === 1) {
    const a = randInt(rng, bc, MAX_NUMBER);
    return { text: `${a} − ${b} × ${c}`, value: a - bc, ltr: (a - b) * c };
  }
  if (shape === 2) {
    const a = randInt(rng, 1, bc);
    return { text: `${b} × ${c} − ${a}`, value: bc - a, ltr: bc - a };
  }
  const d = randInt(rng, 1, MAX_NUMBER - c);
  return { text: `${bc} : ${b} + ${d}`, value: c + d, ltr: c + d };
}

/** m × s − u vs m × (s − u): here the brackets make the value smaller, by u × (m − 1). */
function smallerBracketPair(rng: Rng): [Side, Side] {
  for (let t = 0; t < 500; t++) {
    const [m, s, u] = [randInt(rng, 2, 9), randInt(rng, 3, 30), randInt(rng, 1, 9)];
    if (m * s > MAX_NUMBER || u >= s) continue;
    const plain = { text: `${m} × ${s} − ${u}`, value: m * s - u, ltr: m * s - u };
    return [plain, { text: `${m} × (${s} − ${u})`, value: m * (s - u), ltr: m * s - u }];
  }
  return [
    { text: '4 × 9 − 3', value: 33, ltr: 33 },
    { text: '4 × (9 − 3)', value: 24, ltr: 33 },
  ];
}

/**
 * The same three numbers with and without brackets. Half the pairs are x + y × z vs
 * (x + y) × z or x × y + z vs x × (y + z) (brackets bigger), half m × s − u vs
 * m × (s − u) (brackets smaller), so "the side with brackets wins" is no shortcut.
 */
function bracketPair(rng: Rng): [Side, Side] {
  if (rng() < 0.5) return smallerBracketPair(rng);
  for (let t = 0; t < 500; t++) {
    const [x, y, z] = [randInt(rng, 2, 30), randInt(rng, 2, 9), randInt(rng, 2, 9)];
    if (rng() < 0.5) {
      if ((x + y) * z > MAX_NUMBER) continue;
      const plain = { text: `${x} + ${y} × ${z}`, value: x + y * z, ltr: (x + y) * z };
      return [plain, { text: `(${x} + ${y}) × ${z}`, value: (x + y) * z, ltr: (x + y) * z }];
    }
    const [m, s, u] = [y, x, z];
    if (m * (s + u) > MAX_NUMBER) continue;
    const plain = { text: `${m} × ${s} + ${u}`, value: m * s + u, ltr: m * s + u };
    return [plain, { text: `${m} × (${s} + ${u})`, value: m * (s + u), ltr: m * s + u }];
  }
  return [
    { text: '4 + 3 × 5', value: 19, ltr: 35 },
    { text: '(4 + 3) × 5', value: 35, ltr: 35 },
  ];
}

function twoSides(rng: Rng): [Side, Side] {
  const left = orderSide(rng);
  const wantEqual = rng() < 1 / 3;
  let right = orderSide(rng);
  for (
    let t = 0;
    wantEqual && t < 300 && (right.value !== left.value || right.text === left.text);
    t++
  )
    right = orderSide(rng);
  return [left, right];
}

function compareExpr(rng: Rng, tier: SkillTier): ReasoningItem {
  const pair = rng() < 0.5 ? bracketPair(rng) : twoSides(rng);
  const [left, right] = rng() < 0.5 ? pair : [pair[1], pair[0]];
  const correct = signOf(left.value, right.value);
  const trap = signOf(left.ltr, right.ltr);
  return reasoningItem(
    'expr-order',
    tier,
    ref('compareExpr', { left: left.text, right: right.text }),
    [
      {
        kind: 'choice',
        prompt: ref('askCompareExpr'),
        options: SIGNS.map((s, i) => ({
          id: `o${i}`,
          label: ref('expr', { text: s }),
          correct: s === correct,
          ...(s === correct ? {} : { misconception: s === trap ? 'left-to-right' : 'wrong-sign' }),
        })),
      },
    ],
    [left.value, right.value],
  );
}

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
