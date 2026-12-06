// Math plan Phase 9 forms inside the expression skills (B38, B40, B42): expr-order gains
// `compare-expr` (T2+: two expressions, < = >) and expr-brackets gains `convenient`
// (T2+: a + b + c or 2 × n × 5 where one pair makes a round number). The legacy item
// stays the other form. Every partial result stays within 0..100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { compareExpr } from './expr-compare-generators';
import { evalExpr } from './expression-eval';
import { bracketExpr, exprBrackets, exprOrder, orderExpr } from './expression-generators';
import {
  expressionChoiceStep,
  numberStep,
  pickName,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningItem } from './reasoning-types';

const ORDER_FORMS: readonly FormOption<'value' | 'compare-expr' | 'check'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'compare-expr', minTier: 2 },
  { form: 'check', minTier: 1 },
];
const BRACKET_FORMS: readonly FormOption<'value' | 'convenient' | 'story'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'convenient', minTier: 2 },
  { form: 'story', minTier: 1 },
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

/** M1: "a classmate worked this out — right or wrong?" The claim is the right
 * value half the time and the order slip otherwise. R319: the slip must be a
 * real wrong value (0..100, not the answer) — the old code fell back to the
 * right value whenever the slip was out of range, so ~90% of claims were true.
 * Redraw the expression until the slip is usable, then flip a fair coin. */
function exprCheck(rng: Rng, tier: SkillTier): ReasoningItem {
  for (let t = 0; t < 100; t++) {
    const e = orderExpr(rng, tier);
    const trapOk = e.trap >= 0 && e.trap <= MAX_NUMBER && e.trap !== e.value;
    if (!trapOk) continue;
    const who = pickName(rng);
    const claimed = rng() < 0.5 ? e.value : e.trap;
    return reasoningItem(
      'expr-order',
      tier,
      ref('exprCheck', { who, text: e.text, claimed }),
      [
        {
          kind: 'verdict',
          prompt: ref('askRightWrong'),
          statement: ref('stmtEq', { text: e.text, value: claimed }),
          answer: claimed === e.value,
          ...(claimed === e.value
            ? {}
            : { fix: { prompt: ref('fixEq', { text: e.text }), answer: e.value } }),
        },
      ],
      [e.part.value, e.value],
    );
  }
  // Unreachable in practice (a usable slip shows up within a few draws):
  // fall back to a true claim rather than an invalid one.
  const e = orderExpr(rng, tier);
  const who = pickName(rng);
  return reasoningItem(
    'expr-order',
    tier,
    ref('exprCheck', { who, text: e.text, claimed: e.value }),
    [
      {
        kind: 'verdict',
        prompt: ref('askRightWrong'),
        statement: ref('stmtEq', { text: e.text, value: e.value }),
        answer: true,
      },
    ],
    [e.part.value, e.value],
  );
}

/** M1: pick the expression that fits a short story, then work it out. The story key
 * follows the bracket shape, so each shape is its own situation. R321 NB4: the
 * Sub story redraws until the stash is at most 40 sweets, each gift at most 30
 * and at least one sweet is left; the MulSub story redraws until the gift is at
 * most 40 and at least one marble is left. R322 B4: the Div story redraws until
 * each child has at most 40 sweets and the share is at most 40 (a+b ≤ 80 with
 * c ≥ 2 already implies the share, but the check states it). R322 B2: the
 * owner is never Bình, because the Sub/MulSub stories give sweets to Bình.
 * R323 R4-B2: the MulSub story redraws until the child OWNS at most 40 marbles
 * in total, c*(a+b) ≤ 40 (the gift alone was already capped, but the total
 * reached 100). R323 nit: the story shape is drawn once and kept — redrawing
 * the whole expression re-rolled the shape, so the unconstrained Mul shape
 * crowded out Sub/Div (55/29/15% at T1/T2); the loop now retries within the
 * same shape, so the shapes stay even. The budget is 300 tries because a
 * same-shape retry accepts less often than a free re-roll. */
function exprBracketsStory(rng: Rng, tier: SkillTier): ReasoningItem {
  let e = bracketExpr(rng, tier);
  const form = e.form;
  for (let t = 0; t < 300; t++) {
    const { a, b, c, d } = e.nums;
    const ok =
      e.form === form &&
      (e.form === 1
        ? a <= 40 && b <= 40 && e.value >= 1 && e.value <= 40
        : e.form === 2
          ? a <= 40 && b <= 30 && c <= 30 && e.value >= 1
          : e.form === 3
            ? c * (a + b) <= 40 && d <= 40 && e.value >= 1
            : true);
    if (ok) break;
    e = bracketExpr(rng, tier);
  }
  const { a, b, c, d } = e.nums;
  const [key, allTraps] = [
    [
      'exprBracketsStoryMul',
      [
        { value: `${a} + ${b} × ${c}`, misconception: 'ignore-brackets' as const },
        { value: `${a} × (${b} + ${c})`, misconception: 'wrong-step' as const },
        { value: `(${a} × ${b}) + ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStoryDiv',
      [
        { value: `${a} + ${b} : ${c}`, misconception: 'ignore-brackets' as const },
        { value: `(${a} + ${b}) × ${c}`, misconception: 'wrong-inverse' as const },
        { value: `(${a} × ${b}) : ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStorySub',
      [
        { value: `${a} − ${b} + ${c}`, misconception: 'ignore-brackets' as const },
        { value: `${a} + (${b} + ${c})`, misconception: 'wrong-inverse' as const },
        { value: `(${a} + ${b}) − ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStoryMulSub',
      [
        { value: `${a} + ${b} × ${c} − ${d}`, misconception: 'ignore-brackets' as const },
        // Adds d instead of subtracting it: always non-negative (grade 3 has
        // no negative numbers) and never equal to the answer.
        { value: `(${a} + ${b}) × (${c} + ${d})`, misconception: 'wrong-step' as const },
        { value: `(${a} + ${b}) × ${c} + ${d}`, misconception: 'wrong-step' as const },
      ],
    ],
  ][e.form] as [
    string,
    { value: string; misconception: 'ignore-brackets' | 'wrong-inverse' | 'wrong-step' }[],
  ];
  // A trap that evaluates to the correct value would mark a child wrong for
  // the right number (e.g. Mul trap `a × (b + c)` when a == c). Drop such
  // traps; the choice step still has 3–4 options (oracle allows 3).
  const traps = allTraps.filter((t) => evalExpr(t.value) !== e.value);
  // R322 B2: the Sub and MulSub stories give sweets to "Bình", so the owner
  // must never be Bình — otherwise the child gives sweets to themself. (The
  // Mul/Div stories use fixed names and ignore this param.)
  let who = pickName(rng);
  while (who === 'Bình') who = pickName(rng);
  return reasoningItem(
    'expr-brackets',
    tier,
    // R321 NB4: the Sub and MulSub stories name the child who owns the sweets
    // (and the boxes) — the old stories opened with a nameless "Bạn có".
    ref(key, { a, b, c, d, who, text: e.text }),
    [
      expressionChoiceStep(rng, ref('pickExpr'), e.text, traps),
      numberStep(ref('askValue'), e.value),
    ],
    [e.part.value, e.value],
  );
}

export const exprOrderWithForms: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, ORDER_FORMS);
  if (form === 'compare-expr') return compareExpr(rng, tier);
  if (form === 'check') return exprCheck(rng, tier);
  return exprOrder(rng, tier);
};

export const exprBracketsWithForms: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, BRACKET_FORMS);
  if (form === 'convenient') return convenient(rng, tier);
  if (form === 'story') return exprBracketsStory(rng, tier);
  return exprBrackets(rng, tier);
};
