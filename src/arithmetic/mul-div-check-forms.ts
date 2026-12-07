// M8 second shapes of the large mul/div skills, one per family (DRY across the
// 3-, 4- and 5-digit sizes). Each builder takes the pair the skill's own picker
// drew, so the tier rule, the number range and the arithmetic stay the skill's:
// - × : "Tìm số bị chia: □ : b = a" — the inverse check, worked as a × b.
// - : exact : "thương có mấy chữ số?" first, then the same quotient.
// - : with a remainder : four results, one checks out (q × b + r = a, r < b).
// - giảm n lần : choose the calculation, then work it out.
// None is a Đúng/Sai on one worked result, so none repeats mul-div-find-error.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import {
  type Candidate,
  expressionChoiceStep,
  optionsFrom,
} from '../reasoning/reasoning-distractors';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  arithmeticItem,
  numberChoiceStepCapped,
  numberStep,
  ref,
  wrongMulByForgotCarry,
} from './arithmetic-distractors';

/** The number with its first zero digit dropped (2016 -> 216), if it has one. */
function dropZero(n: number): number | undefined {
  const s = String(n);
  const at = s.indexOf('0');
  return at === -1 ? undefined : Number(s.slice(0, at) + s.slice(at + 1));
}

/** "Tìm số bị chia: □ : b = a." — the dividend is a × b; pick it from four. */
export function findDividendItem(
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  a: number,
  b: number,
  cap: number,
): PracticeItem {
  const product = a * b;
  const candidates: Candidate<number>[] = [
    { value: wrongMulByForgotCarry(a, b), misconception: 'near-miss' },
    ...(a % b === 0 ? [{ value: a / b, misconception: 'wrong-inverse' as const }] : []),
    { value: a + b, misconception: 'wrong-step' },
  ];
  return arithmeticItem(skillId, tier, ref('checkFindDividend', { a, b }), [
    numberChoiceStepCapped(rng, ref('askDividend'), product, candidates, cap),
  ]);
}

/** "Cho phép chia a : b." — how many digits the quotient has, then the quotient. */
export function quotientDigitsItem(
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  a: number,
  b: number,
): PracticeItem {
  const q = a / b;
  const digits = String(a).length;
  const counts = [digits, digits - 1, digits - 2];
  const right = String(q).length;
  const candidates = counts
    .filter((n) => n !== right)
    .map((n) => ({ value: n, misconception: 'near-miss' as const }));
  const label = (n: number): PromptRef => ({
    key: n === 1 ? 'digitsLabelOne' : 'digitsLabel',
    params: { n },
  });
  return arithmeticItem(skillId, tier, ref('divDigitsFirst', { a, b }), [
    {
      kind: 'choice',
      prompt: ref('askQuotientDigits'),
      options: optionsFrom(rng, right, candidates, label, 3),
    },
    numberStep(ref('askQuotientNow'), q),
  ]);
}

interface QuotRem {
  readonly q: number;
  readonly r: number;
}

/** "Bốn bạn cùng tính a : b …" — the four results; only q (dư r) checks out. */
export function remainderPickItem(
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  a: number,
  b: number,
): PracticeItem {
  const q = Math.floor(a / b);
  const r = a - q * b;
  const dropped = dropZero(q);
  const candidates: Candidate<QuotRem>[] = [
    { value: { q: q - 1, r: r + b }, misconception: 'remainder-too-big' },
    ...(dropped !== undefined && dropped > 0
      ? [{ value: { q: dropped, r }, misconception: 'dropped-zero' as const }]
      : []),
    ...(r + 1 < b ? [{ value: { q, r: r + 1 }, misconception: 'near-miss' as const }] : []),
    { value: { q: q + 1, r }, misconception: 'near-miss' },
    { value: { q: q + 10, r }, misconception: 'near-miss' },
  ];
  const label = (v: QuotRem): PromptRef => ({ key: 'quotRemLabel', params: { q: v.q, r: v.r } });
  return arithmeticItem(skillId, tier, ref('divRemPick', { a, b }), [
    {
      kind: 'choice',
      prompt: ref('askRightResult'),
      options: optionsFrom(rng, { q, r }, candidates, label),
    },
  ]);
}

/** "Giảm a {unit} đi b lần." — choose a : b over the bớt / gấp / thêm mix-ups, then work it out. */
export function reduceTimesOpItem(
  tier: SkillTier,
  rng: Rng,
  a: number,
  b: number,
  unit: string,
): PracticeItem {
  const candidates: Candidate<string>[] = [
    { value: `${a} − ${b}`, misconception: 'bot-not-giam' },
    { value: `${a} × ${b}`, misconception: 'wrong-inverse' },
    { value: `${a} + ${b}`, misconception: 'wrong-step' },
  ];
  return arithmeticItem('div-reduce-times', tier, ref('reduceTimesOp', { a, unit, b }), [
    expressionChoiceStep(rng, ref('askWhichCalc'), `${a} : ${b}`, candidates),
    numberStep(ref('askResultUnit', { unit }), a / b),
  ]);
}
