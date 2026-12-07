// M8 wiring: the eleven large mul/div skills draw their second shape
// (mul-div-check-forms.ts) one time in three, at every tier; the other two
// draws keep today's generator. The pair comes from the skill's own picker.
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { RANGE_999, RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import {
  DIV_CALC_GENERATORS,
  pickDivExact3d,
  pickDivRemainder2d,
  pickDivRemainder3d,
} from './div-calc-generators';
import {
  DIV_MENTAL_GENERATORS,
  pickReduceTimesPair,
  REDUCE_TIMES_UNITS,
} from './div-mental-generators';
import {
  findDividendItem,
  quotientDigitsItem,
  reduceTimesOpItem,
  remainderPickItem,
} from './mul-div-check-forms';
import {
  LARGE_DIV_GENERATORS,
  pickDivExactNd,
  pickDivRemainderNd,
} from './mul-div-large-generators';
import { MUL_DIV_MISSING_DIGIT_GENERATORS } from './mul-div-missing-digit-generators';
import { pickMulPair } from './mul-generators';

type PairPicker = (rng: Rng, tier: SkillTier) => [number, number];

const FORMS: readonly FormOption<'today' | 'check'>[] = [
  { form: 'today', minTier: 1 },
  { form: 'today', minTier: 1 },
  { form: 'check', minTier: 1 },
];

function withCheck(
  today: ReasoningGenerator | undefined,
  check: ReasoningGenerator,
): ReasoningGenerator {
  if (!today) throw new Error('mul-div-check: no generator to extend');
  return (rng, tier) =>
    pickForm(rng, tier, FORMS) === 'check' ? check(rng, tier) : today(rng, tier);
}

const mul = (id: string, cap: number): ReasoningGenerator =>
  withCheck(MUL_DIV_MISSING_DIGIT_GENERATORS[id], (rng, tier) => {
    const [a, b] = pickMulPair(rng, cap, tier);
    return findDividendItem(id, tier, rng, a, b, cap);
  });

const div = (id: string, pair: PairPicker): ReasoningGenerator =>
  withCheck(MUL_DIV_MISSING_DIGIT_GENERATORS[id], (rng, tier) => {
    const [a, b] = pair(rng, tier);
    return quotientDigitsItem(id, tier, rng, a, b);
  });

const rem = (
  id: string,
  today: ReasoningGenerator | undefined,
  pair: PairPicker,
): ReasoningGenerator =>
  withCheck(today, (rng, tier) => {
    const [a, b] = pair(rng, tier);
    return remainderPickItem(id, tier, rng, a, b);
  });

const reduceTimes = withCheck(DIV_MENTAL_GENERATORS['div-reduce-times'], (rng, tier) => {
  const unit = pick(rng, REDUCE_TIMES_UNITS);
  const [a, b] = pickReduceTimesPair(rng, tier);
  return reduceTimesOpItem(tier, rng, a, b, unit);
});

export const MUL_DIV_CHECK_GENERATORS: Readonly<Record<string, ReasoningGenerator>> = {
  'mul-3d-1d': mul('mul-3d-1d', RANGE_999),
  'mul-4d-1d': mul('mul-4d-1d', RANGE_10000),
  'mul-5d-1d': mul('mul-5d-1d', RANGE_100000),
  'div-3d-1d': div('div-3d-1d', pickDivExact3d),
  'div-4d-1d': div('div-4d-1d', (rng, tier) => pickDivExactNd(rng, 4, tier)),
  'div-5d-1d': div('div-5d-1d', (rng, tier) => pickDivExactNd(rng, 5, tier)),
  'div-2d-1d-remainder': rem(
    'div-2d-1d-remainder',
    DIV_CALC_GENERATORS['div-2d-1d-remainder'],
    pickDivRemainder2d,
  ),
  'div-3d-1d-remainder': rem(
    'div-3d-1d-remainder',
    DIV_CALC_GENERATORS['div-3d-1d-remainder'],
    pickDivRemainder3d,
  ),
  'div-4d-1d-remainder': rem(
    'div-4d-1d-remainder',
    LARGE_DIV_GENERATORS['div-4d-1d-remainder'],
    (rng, tier) => pickDivRemainderNd(rng, 4, tier),
  ),
  'div-5d-1d-remainder': rem(
    'div-5d-1d-remainder',
    LARGE_DIV_GENERATORS['div-5d-1d-remainder'],
    (rng, tier) => pickDivRemainderNd(rng, 5, tier),
  ),
  'div-reduce-times': reduceTimes,
};
