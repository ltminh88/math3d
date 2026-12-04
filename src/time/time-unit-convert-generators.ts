// time-unit-convert (Toán P6, decision M8): giờ↔phút, ngày↔giờ, tuần↔ngày, năm↔tháng,
// whole numbers only, two units per item, every number ≤ 200. Text only (no scene).
// Forms: to the small unit (T1+, "2 giờ = … phút"), compound to the small unit (T2+,
// "1 tuần 3 ngày = … ngày") and back to the big unit (T2+, "48 giờ = … ngày").
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { type Candidate, optionsFrom, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { timeItem } from './time-distractors';
import type { TimeGenerator } from './time-scene-types';

type Pair = 'hm' | 'dh' | 'wd' | 'ym';
type Form = 'ToSmall' | 'Compound' | 'ToBig';

const PAIRS: readonly Pair[] = ['hm', 'dh', 'wd', 'ym'];
const FACTOR: Record<Pair, number> = { hm: 60, dh: 24, wd: 7, ym: 12 };
/** Most of the big unit per tier: up to 3 giờ / 4 ngày / 8 tuần / 5 năm from T2. */
const MAX_BIG: Record<SkillTier, Record<Pair, number>> = {
  1: { hm: 3, dh: 3, wd: 5, ym: 3 },
  2: { hm: 3, dh: 4, wd: 8, ym: 5 },
  3: { hm: 3, dh: 4, wd: 8, ym: 5 },
};
/** Compound: the big part and the small parts that read naturally ("1 giờ 15 phút"). */
const COMPOUND_A: Record<Pair, number> = { hm: 2, dh: 3, wd: 4, ym: 3 };
const range = (lo: number, hi: number): number[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const COMPOUND_B: Record<SkillTier, Record<Pair, readonly number[]>> = {
  1: { hm: [], dh: [], wd: [], ym: [] },
  2: { hm: [10, 15, 20, 30, 40, 45], dh: [2, 4, 6, 8, 10, 12], wd: range(1, 6), ym: range(1, 11) },
  3: { hm: range(1, 11).map((k) => k * 5), dh: range(1, 23), wd: range(1, 6), ym: range(1, 11) },
};
const CAP = 200;

const FORMS: readonly FormOption<Form>[] = [
  { form: 'ToSmall', minTier: 1 },
  { form: 'Compound', minTier: 2 },
  { form: 'ToBig', minTier: 2 },
];

function numberChoice(rng: Rng, answer: number, candidates: Candidate<number>[]): ReasoningStep {
  const near: Candidate<number>[] = [1, -1, 2, 10, -10].map((d) => ({
    value: answer + d,
    misconception: 'near-miss',
  }));
  const valid = [...candidates, ...near].filter(
    (c) => Number.isInteger(c.value) && c.value >= 1 && c.value <= CAP,
  );
  return {
    kind: 'choice',
    prompt: ref('askConvFill'),
    options: optionsFrom(rng, answer, valid, (n) => ref('num', { n })),
  };
}

export const timeUnitConvert: TimeGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, FORMS);
  const pair = pick(rng, PAIRS);
  const f = FACTOR[pair];
  const key = `conv${form}_${pair}`;
  if (form === 'ToSmall') {
    const a = pick(rng, range(1, MAX_BIG[tier][pair]));
    const step = numberChoice(rng, a * f, [
      { value: a * (f === 60 ? 100 : 10), misconception: 'wrong-unit' },
      { value: a + f, misconception: 'add-instead-of-times' },
      { value: (a + 1) * f, misconception: 'near-miss' },
    ]);
    return timeItem('time-unit-convert', tier, ref(key, { a }), [step], [a * f]);
  }
  if (form === 'Compound') {
    const a = pick(rng, range(1, COMPOUND_A[pair]));
    const b = pick(rng, COMPOUND_B[tier][pair]);
    const answer = a * f + b;
    const step = numberChoice(rng, answer, [
      { value: a * f, misconception: 'one-step-only' },
      { value: Number(`${a}${b}`), misconception: 'wrong-unit' },
      { value: a + b, misconception: 'add-instead-of-times' },
    ]);
    return timeItem('time-unit-convert', tier, ref(key, { a, b }), [step], [a * f, answer]);
  }
  const q = pick(rng, range(2, MAX_BIG[tier][pair]));
  const x = q * f;
  const step = numberChoice(rng, q, [
    { value: x / 10, misconception: 'wrong-unit' },
    { value: q + 1, misconception: 'near-miss' },
    { value: q - 1, misconception: 'near-miss' },
  ]);
  return timeItem('time-unit-convert', tier, ref(key, { x }), [step], [q]);
};
