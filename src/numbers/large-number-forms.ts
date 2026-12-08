// Large-number forms (Math plan Phase 7): the B45/B46/B59/B60 skills show in new
// forms next to their legacy item — `neighbours` and `consecutive-three` (T1+),
// `sequence` and `number-line` (T2+) in the read/write skills, `compare-with-sum`
// (T2+) in num-compare-10000, `missing-digit-compare` (T3) in num-compare-100000,
// `digit-cards` (T2+) in num-place-value-10000 and `digit-riddle` (T3) in
// num-expand-100000. M6 adds `compare-pop` (T1+) in num-compare-10000,
// `compare-seats` (T1+) in num-compare-100000 and `expand-reverse` (T1+) in
// num-expand-100000. The picker is the frozen `pickForm` (Phase 1): one rng draw
// per call, uniform among eligible rows, so a form's weight IS its row count —
// legacy ×3, so it keeps 3/5 of T1 and 3/7 of T2/T3 in the read/write skills,
// 3/4 of every other tier that has a new form.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import { digitCards, digitRiddle } from './digit-cards-riddle-generators';
import { compareWithSum, missingDigitCompare } from './large-compare-forms-generators';
import {
  largeConsecutive,
  largeNeighbours,
  largeNumberLine,
  largeSequence,
} from './large-neighbour-sequence-generators';
import { comparePopForm, compareSeatsForm } from './m6-numbers-compare-forms';
import { expandReverseForm } from './m6-numbers-forms';

type Generator = (rng: Rng, tier: SkillTier) => PracticeItem;

export type LargeNumberForm =
  | 'legacy'
  | 'neighbours'
  | 'consecutive-three'
  | 'sequence'
  | 'number-line'
  | 'compare-with-sum'
  | 'missing-digit-compare'
  | 'digit-cards'
  | 'digit-riddle'
  | 'compare-pop'
  | 'compare-seats'
  | 'expand-reverse';

const LEGACY: readonly FormOption<LargeNumberForm>[] = Array.from({ length: 3 }, () => ({
  form: 'legacy' as const,
  minTier: 1 as const,
}));

const READ_WRITE: readonly FormOption<LargeNumberForm>[] = [
  ...LEGACY,
  { form: 'neighbours', minTier: 1 },
  { form: 'consecutive-three', minTier: 1 },
  { form: 'sequence', minTier: 2 },
  { form: 'number-line', minTier: 2 },
];

export const LARGE_NUMBER_FORMS: Readonly<Record<string, readonly FormOption<LargeNumberForm>[]>> =
  {
    'num-read-write-10000': READ_WRITE,
    'num-read-write-100000': READ_WRITE,
    'num-compare-10000': [
      ...LEGACY,
      { form: 'compare-with-sum', minTier: 2 },
      { form: 'compare-pop', minTier: 1 },
    ],
    'num-compare-100000': [
      ...LEGACY,
      { form: 'missing-digit-compare', minTier: 3 },
      { form: 'compare-seats', minTier: 1 },
    ],
    'num-place-value-10000': [...LEGACY, { form: 'digit-cards', minTier: 2 }],
    'num-expand-100000': [
      ...LEGACY,
      { form: 'digit-riddle', minTier: 3 },
      { form: 'expand-reverse', minTier: 1 },
    ],
  };

/** Pick the form for one item of `skillId` (one rng draw, see item-form-picker). */
export const pickLargeNumberForm = (rng: Rng, tier: SkillTier, skillId: string): LargeNumberForm =>
  pickForm(rng, tier, LARGE_NUMBER_FORMS[skillId] as readonly FormOption<LargeNumberForm>[]);

type FormGenerator = (rng: Rng, tier: SkillTier, skillId: string) => PracticeItem;
const skill = (skillId: string) =>
  ({ skillId, digits: skillId.endsWith('100000') ? 5 : 4 }) as const;

const FORM_GENERATORS: Readonly<Record<Exclude<LargeNumberForm, 'legacy'>, FormGenerator>> = {
  neighbours: (rng, tier, id) => largeNeighbours(rng, tier, skill(id)),
  'consecutive-three': (rng, tier, id) => largeConsecutive(rng, tier, skill(id)),
  sequence: (rng, tier, id) => largeSequence(rng, tier, skill(id)),
  'number-line': (rng, tier, id) => largeNumberLine(rng, tier, skill(id)),
  'compare-with-sum': compareWithSum,
  'missing-digit-compare': missingDigitCompare,
  'digit-cards': digitCards,
  'digit-riddle': digitRiddle,
  'compare-pop': comparePopForm,
  'compare-seats': compareSeatsForm,
  'expand-reverse': expandReverseForm,
};

/** The skill's generator with its Phase 7 forms: one form draw, then legacy or the form. */
export const withLargeForms =
  (skillId: string, legacy: Generator): Generator =>
  (rng, tier) => {
    const form = pickLargeNumberForm(rng, tier, skillId);
    return form === 'legacy' ? legacy(rng, tier) : FORM_GENERATORS[form](rng, tier, skillId);
  };
