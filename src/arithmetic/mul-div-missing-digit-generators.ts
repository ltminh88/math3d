// Missing digit in × and : (Math plan Phase 9, B41, B72): a T2+ form of the 3–5-digit
// mul/div skills, in the lesson's range. The pair comes from the skill's own picker, so
// the tier rule still holds. T2 hides one digit of the long factor, the product, the
// dividend or the quotient; T3 hides one digit on each side of "=". Every digit 0–9 is
// tried (no leading zero), and only a filling with exactly one solution is used.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_999, RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import { pickDivExact3d } from './div-calc-generators';
import { DIV_GENERATORS } from './div-generators';
import { LARGE_DIV_GENERATORS, pickDivExactNd } from './mul-div-large-generators';
import { MUL_GENERATORS, pickMulPair } from './mul-generators';

type Op = '×' | ':';
type PairPicker = (rng: Rng, tier: SkillTier) => [number, number];

const FORMS: readonly FormOption<'calc' | 'missing-digit'>[] = [
  { form: 'calc', minTier: 1 },
  { form: 'calc', minTier: 1 },
  { form: 'missing-digit', minTier: 2 },
];

/** Positions (index into the digit string) hidden in the left and right number. */
interface Blanks {
  readonly left: readonly number[];
  readonly right: readonly number[];
}

const hide = (digits: string, at: readonly number[]): string =>
  digits
    .split('')
    .map((d, i) => (at.includes(i) ? '?' : d))
    .join('');

/** How many digit fillings make `left op b = right` true (no leading zero). */
function solutionCount(left: string, op: Op, b: number, right: string): number {
  const blanks = (left + right).split('?').length - 1;
  let count = 0;
  for (let code = 0; code < 10 ** blanks; code++) {
    const ds = String(code).padStart(blanks, '0');
    let k = 0;
    const fill = (s: string) => s.replace(/\?/g, () => ds[k++] as string);
    const l = fill(left);
    const r = fill(right);
    if (l.startsWith('0') || r.startsWith('0')) continue;
    if (op === '×' ? Number(l) * b === Number(r) : Number(r) * b === Number(l)) count++;
  }
  return count;
}

function chooseBlanks(rng: Rng, tier: SkillTier, left: string, right: string): Blanks {
  const inLeft = randInt(rng, 0, left.length - 1);
  const inRight = randInt(rng, 0, right.length - 1);
  if (tier === 3) return { left: [inLeft], right: [inRight] };
  return rng() < 0.5 ? { left: [inLeft], right: [] } : { left: [], right: [inRight] };
}

function missingDigitItem(skillId: string, op: Op, pair: PairPicker): ReasoningGenerator {
  return (rng, tier) => {
    for (let t = 0; t < 200; t++) {
      const [a, b] = pair(rng, tier);
      const left = String(a);
      const right = String(op === '×' ? a * b : a / b);
      const blanks = chooseBlanks(rng, tier, left, right);
      const shownLeft = hide(left, blanks.left);
      const shownRight = hide(right, blanks.right);
      if (solutionCount(shownLeft, op, b, shownRight) !== 1) continue;
      const answers = [
        ...blanks.left.map((i) => Number(left[i])),
        ...blanks.right.map((i) => Number(right[i])),
      ];
      const equation = `${shownLeft} ${op} ${b} = ${shownRight}`;
      const steps =
        answers.length === 1
          ? [numberStep(ref('askMissingDigit'), answers[0] as number)]
          : [
              numberStep(ref('askDigitFirst'), answers[0] as number),
              numberStep(ref('askDigitSecond'), answers[1] as number),
            ];
      const key = answers.length === 1 ? 'missingDigitEq' : 'missingDigitsEq';
      return arithmeticItem(skillId, tier, ref(key, { equation, a, b }), steps);
    }
    return arithmeticItem(
      skillId,
      tier,
      ref('missingDigitEq', { equation: '2?4 × 3 = 672', a: 224, b: 3 }),
      [numberStep(ref('askMissingDigit'), 2)],
    );
  };
}

function withMissingDigit(
  skillId: string,
  calc: ReasoningGenerator | undefined,
  op: Op,
  pair: PairPicker,
): ReasoningGenerator {
  if (!calc) throw new Error(`missing-digit: no calc generator for "${skillId}"`);
  const missing = missingDigitItem(skillId, op, pair);
  return (rng, tier) =>
    pickForm(rng, tier, FORMS) === 'missing-digit' ? missing(rng, tier) : calc(rng, tier);
}

export const MUL_DIV_MISSING_DIGIT_GENERATORS: Readonly<Record<string, ReasoningGenerator>> = {
  'mul-3d-1d': withMissingDigit('mul-3d-1d', MUL_GENERATORS['mul-3d-1d'], '×', (rng, tier) =>
    pickMulPair(rng, RANGE_999, tier),
  ),
  'mul-4d-1d': withMissingDigit('mul-4d-1d', MUL_GENERATORS['mul-4d-1d'], '×', (rng, tier) =>
    pickMulPair(rng, RANGE_10000, tier),
  ),
  'mul-5d-1d': withMissingDigit('mul-5d-1d', MUL_GENERATORS['mul-5d-1d'], '×', (rng, tier) =>
    pickMulPair(rng, RANGE_100000, tier),
  ),
  'div-3d-1d': withMissingDigit('div-3d-1d', DIV_GENERATORS['div-3d-1d'], ':', pickDivExact3d),
  'div-4d-1d': withMissingDigit('div-4d-1d', LARGE_DIV_GENERATORS['div-4d-1d'], ':', (rng, tier) =>
    pickDivExactNd(rng, 4, tier),
  ),
  'div-5d-1d': withMissingDigit('div-5d-1d', LARGE_DIV_GENERATORS['div-5d-1d'], ':', (rng, tier) =>
    pickDivExactNd(rng, 5, tier),
  ),
};
