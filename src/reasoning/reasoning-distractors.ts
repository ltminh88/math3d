// Step and option building for reasoning items: the correct answer plus distractors that each stand for a
// named misconception. Candidates outside the number cap, duplicates and the answer itself are
// dropped; missing slots are filled with near misses (answer ± 1, ± 2, ± 10).
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { evalExpr } from './expression-eval';
import { withinCap } from './reasoning-ranges';
import type {
  ChoiceOption,
  Misconception,
  PromptRef,
  ReasoningItem,
  ReasoningStep,
} from './reasoning-types';

export interface Candidate<T> {
  readonly value: T;
  readonly misconception: Misconception;
}

const NEAR = [1, -1, 2, -2, 10, -10, 3, -3];

const numberLabel = (n: number): PromptRef => ({ key: 'num', params: { n } });

/** Correct first, then misconception distractors in order, capped at `count`, shuffled. */
export function optionsFrom<T>(
  rng: Rng,
  correct: T,
  candidates: readonly Candidate<T>[],
  toLabel: (value: T) => PromptRef,
  count = 4,
): ChoiceOption[] {
  const seen = new Set([JSON.stringify(toLabel(correct))]);
  const options: ChoiceOption[] = [{ id: 'o0', label: toLabel(correct), correct: true }];
  for (const c of candidates) {
    if (options.length >= count) break;
    const label = toLabel(c.value);
    const key = JSON.stringify(label);
    if (seen.has(key)) continue;
    seen.add(key);
    options.push({
      id: `o${options.length}`,
      label,
      correct: false,
      misconception: c.misconception,
    });
  }
  return shuffle(rng, options);
}

/** Numeric options (3-4): misconception values first, then near misses, all within the cap. */
export function numberOptions(
  rng: Rng,
  answer: number,
  candidates: readonly Candidate<number>[],
  count = 4,
): ChoiceOption[] {
  const valid = candidates.filter((c) => withinCap(c.value) && c.value !== answer);
  const near: Candidate<number>[] = NEAR.map((d) => ({
    value: answer + d,
    misconception: 'near-miss' as const,
  })).filter((c) => withinCap(c.value));
  return optionsFrom(rng, answer, [...valid, ...near], numberLabel, count);
}

export const numberStep = (prompt: PromptRef, answer: number): ReasoningStep => ({
  kind: 'number',
  prompt,
  answer,
});

export function numberChoiceStep(
  rng: Rng,
  prompt: PromptRef,
  answer: number,
  candidates: readonly Candidate<number>[],
): ReasoningStep {
  return { kind: 'choice', prompt, options: numberOptions(rng, answer, candidates) };
}

/**
 * Expression options shown as text (`6 × 4 + 6`); the strings are language-neutral symbols.
 * With `dropEqualValue`, a trap whose value equals the right answer's value is dropped:
 * two options must never both be right. The flag is opt-in: some steps need
 * same-value options on purpose (groupings of one sum, expanded sums, parts of one
 * expression), so the default keeps them. If the right string does not evaluate,
 * nothing is dropped and only label duplicates are removed.
 */
export function expressionChoiceStep(
  rng: Rng,
  prompt: PromptRef,
  correct: string,
  candidates: readonly Candidate<string>[],
  opts?: { dropEqualValue?: boolean },
): ReasoningStep {
  const label = (text: string): PromptRef => ({ key: 'expr', params: { text } });
  const answer = opts?.dropEqualValue ? evalExpr(correct) : Number.NaN;
  const kept = opts?.dropEqualValue
    ? candidates.filter((c) => Number.isNaN(answer) || evalExpr(c.value) !== answer)
    : candidates;
  return { kind: 'choice', prompt, options: optionsFrom(rng, correct, kept, label) };
}

export const ref = (key: string, params?: PromptRef['params']): PromptRef =>
  params ? { key, params } : { key };

export const reasoningItem = (
  skillId: string,
  tier: SkillTier,
  story: PromptRef,
  steps: readonly ReasoningStep[],
  work: readonly number[] = [],
): ReasoningItem => ({ skillId, tier, story, steps, work });

/** Countable things a word problem can be about (the `i:` noun params). */
export const GENERIC_NOUNS = [
  'i:marble',
  'i:candy',
  'i:flower',
  'i:book',
  'i:apple',
  'i:fish',
  'i:orange',
  'i:ball',
  'i:notebook',
  'i:pencil',
  'i:cake',
  'i:banana',
  'i:mango',
  'i:chicken',
  'i:eraser',
  'i:crayon',
] as const;
const NAMES = [
  ['Mai', 'Nam'],
  ['An', 'Bình'],
  ['Lan', 'Hùng'],
  ['Linh', 'Minh'],
  ['Hoa', 'Tuấn'],
  ['Thu', 'Đức'],
  ['Ngọc', 'Khang'],
  ['Hà', 'Long'],
  ['Trang', 'Phong'],
  ['Vy', 'Quân'],
] as const;

export const pickNoun = (rng: Rng): string => pick(rng, GENERIC_NOUNS);

/** Things that can be lined up in rows or packed into boxes and bags: the
 *  generic nouns minus the animals (R328 B2: no chickens or fish in a row,
 *  a box or a bag). Used by the mul/div word problems, the unknown word
 *  problems and the expr-order bag/box stories. */
export const NO_ANIMAL_NOUNS = GENERIC_NOUNS.filter(
  (n) => n !== 'i:fish' && n !== 'i:chicken',
) as readonly string[];

/** School supplies a class owns (R331 NB1): books, notebooks, pencils,
 *  erasers, crayons. R336: no 'i:pen' — it renders "cái bút", which is not in
 *  the pre-existing test's ALL_NOUNS list ("2-digit word problems keep the
 *  small personal contexts" requires every 2-digit story to name one). */
export const SCHOOL_NOUNS = ['i:book', 'i:notebook', 'i:pencil', 'i:eraser', 'i:crayon'] as const;

/** Food nouns only — things that can sit on a plate (review: plates hold food,
 *  not books; R328: no fish on a plate). Used by the div-2d-1d-wp plates form. */
export const FOOD_NOUNS = [
  'i:apple',
  'i:orange',
  'i:banana',
  'i:mango',
  'i:cake',
  'i:candy',
] as const;

/** Things a school canteen sells — fruit and snacks only (R328 B3: a canteen
 *  sells no books or stationery). Used by the money-change-back canteen form. */
export const CANTEEN_NOUNS = [
  'i:apple',
  'i:orange',
  'i:banana',
  'i:mango',
  'i:cake',
  'i:candy',
] as const;
export const pickNames = (rng: Rng): readonly [string, string] => pick(rng, NAMES);
/** One name (a context that names a single child, not a pair). */
export const pickName = (rng: Rng): string => pick(rng, NAMES.flat());
