// mul-div-zero-one (Math plan Phase 8, B8): the rules n × 1 = 1 × n = n : 1 = n and
// n × 0 = 0 × n = 0 : n = 0, with n in 2..10. Three forms: rule-calc (T1+, pick the
// result), rule-true-false (T2+, a classmate's claim with the usual slip) and
// missing (T3, one blank that has exactly one solution — "? × 0 = 0" never appears);
// M7 adds plates (T1+, the rules told as a story).
// A divisor is never 0.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import { optionsFrom, pickName } from '../reasoning/reasoning-distractors';
import type { Misconception, ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';

type RuleShape = 'times-one' | 'one-times' | 'div-one' | 'times-zero' | 'zero-times' | 'zero-div';

const SHAPES: readonly RuleShape[] = [
  'times-one',
  'one-times',
  'div-one',
  'times-zero',
  'zero-times',
  'zero-div',
];

interface RuleFact {
  readonly a: number;
  readonly op: '×' | ':';
  readonly b: number;
  readonly answer: number;
}

function ruleFact(shape: RuleShape, n: number): RuleFact {
  if (shape === 'times-one') return { a: n, op: '×', b: 1, answer: n };
  if (shape === 'one-times') return { a: 1, op: '×', b: n, answer: n };
  if (shape === 'div-one') return { a: n, op: ':', b: 1, answer: n };
  if (shape === 'times-zero') return { a: n, op: '×', b: 0, answer: 0 };
  if (shape === 'zero-times') return { a: 0, op: '×', b: n, answer: 0 };
  return { a: 0, op: ':', b: n, answer: 0 };
}

/** The slips a child makes on a rule: 0 rules give back n or 1; 1 rules give 1,
 *  add or take 1 (×1 read as +1, :1 read as −1), or 0 (the ×0 rule). */
function ruleSlips(shape: RuleShape, n: number): number[] {
  if (shape === 'times-zero' || shape === 'zero-times' || shape === 'zero-div') return [n, 1];
  return [1, shape === 'div-one' ? n - 1 : n + 1, 0].filter((v) => v !== n);
}

const misconceptionOf = (fact: RuleFact): Misconception =>
  fact.answer === 0 ? 'zero-rule' : 'one-rule';

const drawRule = (rng: Rng): { shape: RuleShape; n: number; fact: RuleFact } => {
  const shape = pick(rng, SHAPES);
  const n = randInt(rng, 2, 10);
  return { shape, n, fact: ruleFact(shape, n) };
};

function ruleCalc(rng: Rng, tier: SkillTier): PracticeItem {
  const { shape, n, fact } = drawRule(rng);
  const misconception = misconceptionOf(fact);
  const options = optionsFrom(
    rng,
    fact.answer,
    ruleSlips(shape, n).map((value) => ({ value, misconception })),
    (v: number) => ref('num', { n: v }),
    3,
  );
  return arithmeticItem('mul-div-zero-one', tier, ref('zeroOneCalc', { ...fact }), [
    { kind: 'choice', prompt: ref('askResult'), options },
  ]);
}

function ruleTrueFalse(rng: Rng, tier: SkillTier): PracticeItem {
  const { shape, n, fact } = drawRule(rng);
  const truth = rng() < 0.5;
  const shown = truth ? fact.answer : pick(rng, ruleSlips(shape, n));
  const name = pickName(rng);
  const step: ReasoningStep = {
    kind: 'verdict',
    prompt: ref('isNameTrue', { name }),
    statement: ref('stmtEq', { text: `${fact.a} ${fact.op} ${fact.b}`, value: shown }),
    answer: truth,
    ...(truth ? {} : { fix: { prompt: ref('askCorrect'), answer: fact.answer } }),
  };
  const story = ref(fact.op === '×' ? 'errorMul' : 'errorDiv', {
    name,
    a: fact.a,
    b: fact.b,
    shown,
  });
  return arithmeticItem('mul-div-zero-one', tier, story, [step], truth ? [] : [fact.answer]);
}

/** One blank, one solution: "? × 0 = 0", "0 × ? = 0" and "0 : ? = 0" are left out
 *  (every number fits), and the blank divisor always solves to 1, never 0. */
const MISSING: readonly ((n: number) => { expr: string; answer: number })[] = [
  (n) => ({ expr: `□ × 1 = ${n}`, answer: n }),
  (n) => ({ expr: `1 × □ = ${n}`, answer: n }),
  (n) => ({ expr: `${n} × □ = ${n}`, answer: 1 }),
  (n) => ({ expr: `□ × ${n} = 0`, answer: 0 }),
  (n) => ({ expr: `${n} × □ = 0`, answer: 0 }),
  (n) => ({ expr: `□ : 1 = ${n}`, answer: n }),
  (n) => ({ expr: `${n} : □ = ${n}`, answer: 1 }),
  (n) => ({ expr: `□ : ${n} = 0`, answer: 0 }),
];

function ruleMissing(rng: Rng, tier: SkillTier): PracticeItem {
  const { expr, answer } = pick(rng, MISSING)(randInt(rng, 2, 10));
  return arithmeticItem('mul-div-zero-one', tier, ref('zeroOneMissing', { expr }), [
    numberStep(ref('askMissingNumber'), answer),
  ]);
}

/** M7 second shape: the rules in a story — one orange on each plate (1 × n),
 *  0 points on every ring-toss turn (0 × n), every cake packed into one box (n : 1). */
const PLATES: readonly { story: string; shape: RuleShape; ask: string }[] = [
  { story: 'zeroOnePlatesOne', shape: 'one-times', ask: 'askPlatesOranges' },
  { story: 'zeroOneRingToss', shape: 'zero-times', ask: 'askRingTossPoints' },
  { story: 'zeroOneOneBox', shape: 'div-one', ask: 'askOneBoxCakes' },
];

function rulePlates(rng: Rng, tier: SkillTier): PracticeItem {
  const { story, shape, ask } = pick(rng, PLATES);
  const n = randInt(rng, 2, 10);
  const fact = ruleFact(shape, n);
  const misconception = misconceptionOf(fact);
  const options = optionsFrom(
    rng,
    fact.answer,
    ruleSlips(shape, n).map((value) => ({ value, misconception })),
    (v: number) => ref('num', { n: v }),
    3,
  );
  const { a, op, b } = fact;
  const name = pickName(rng);
  return arithmeticItem('mul-div-zero-one', tier, ref(story, { name, n, a, op, b }), [
    { kind: 'choice', prompt: ref(ask, { name }), options },
  ]);
}

type ZeroOneForm = 'rule-calc' | 'rule-true-false' | 'missing' | 'plates';

export const ZERO_ONE_FORMS: readonly FormOption<ZeroOneForm>[] = [
  { form: 'rule-calc', minTier: 1 },
  { form: 'rule-true-false', minTier: 2 },
  { form: 'missing', minTier: 3 },
  { form: 'plates', minTier: 1 },
];

export function mulDivZeroOne(rng: Rng, tier: SkillTier): PracticeItem {
  const form = pickForm(rng, tier, ZERO_ONE_FORMS);
  if (form === 'missing') return ruleMissing(rng, tier);
  if (form === 'rule-true-false') return ruleTrueFalse(rng, tier);
  if (form === 'plates') return rulePlates(rng, tier);
  return ruleCalc(rng, tier);
}
