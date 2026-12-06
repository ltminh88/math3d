// expr-order's `compare-expr` form (Math plan Phase 9, T2+): two expressions, < = >.
// Split from expr-compare-convenient-generators.ts (M1): the file was 195 lines and
// the second-situation forms need room. Pure move — same items for the same seeds.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { ReasoningItem } from './reasoning-types';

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

export function compareExpr(rng: Rng, tier: SkillTier): ReasoningItem {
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
