// Daily-practice questions (phase 11, pure): one 3-choice question per learned × / : fact.
// Multiplication reuses the quiz dialog's builder; division mirrors it (a = dividend,
// b = divisor, answer = quotient, distractors from the same classes). Skill keys use the
// step kit, not this module. R188: both ops show in several forms (direct, find-factor,
// div-link, groups; count-on is mul-only) — see table-question-forms.ts.

import { placeAnswer } from '../learning/distractor-picker';
import { type FactKey, parseFactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { type Rng, randInt } from '../learning/seeded-rng';
import { buildQuizQuestion, pickThreeChoiceDistractors } from './learning-quiz-adapter';
import type { Question } from './question-types';
import {
  nearDividendDistractors,
  nearFactorDistractors,
  pickTableForm,
  TABLE_GROUP_NOUN_COUNT,
  type TableQuestionForm,
} from './table-question-forms';
import { buildCompareSign, buildWhichFact } from './table-question-new-forms';

/** A 3-choice question for a learned × / : fact, its form steered off `avoid`
 * (pickTableForm). Throws for skill keys. */
export function buildDailyQuestion(
  key: FactKey,
  stat: FactStat | undefined,
  rng: Rng,
  avoid: readonly number[] = [],
): Question {
  const parsed = parseFactKey(key);
  if (!parsed) throw new Error(`daily: not an arithmetic fact "${key}"`);
  if (parsed.op === 'mul')
    return buildQuizQuestion(key, { mode: 'practice', table: 0, stat, avoid }, rng);
  const { dividend, divisor } = parsed;
  const quotient = dividend / divisor;
  const box = stat?.box ?? 1;
  const form: TableQuestionForm = pickTableForm('div', box, 0, key, stat?.seen, rng, avoid);
  const review = (stat?.attempts ?? 0) > 0 && stat?.box === 1;
  // Phase 04: the two new forms build their own answer + options.
  if (form === 'which-fact') {
    const built = buildWhichFact('div', divisor, quotient, rng);
    return {
      id: `d${dividend}_${divisor}`,
      factKey: key,
      a: dividend,
      b: divisor,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: dividend,
    };
  }
  if (form === 'compare-sign') {
    const built = buildCompareSign(quotient, rng);
    return {
      id: `d${dividend}_${divisor}`,
      factKey: key,
      a: dividend,
      b: divisor,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: dividend,
      compareTo: built.compareTo,
    };
  }
  let ask: number;
  let distractors: number[];
  let nounIndex: number | undefined;
  if (form === 'find-factor-a') {
    ask = quotient;
    distractors = nearFactorDistractors(ask, divisor, rng);
  } else if (form === 'find-factor-b') {
    ask = divisor;
    distractors = nearFactorDistractors(ask, quotient, rng);
  } else if (form === 'div-link') {
    ask = dividend;
    distractors = nearDividendDistractors(dividend, divisor, rng);
  } else {
    ask = quotient;
    if (form === 'groups') nounIndex = randInt(rng, 0, TABLE_GROUP_NOUN_COUNT - 1);
    distractors = pickThreeChoiceDistractors(
      {
        factKey: key,
        a: divisor,
        b: quotient,
        answer: quotient,
        dividend,
        errorBank: stat?.errs ?? [],
      },
      rng,
    );
  }
  const { choices } = placeAnswer(ask, distractors, rng);
  return {
    id: `d${dividend}_${divisor}`,
    factKey: key,
    a: dividend,
    b: divisor,
    answer: ask,
    options: choices.map((value) => ({ value, label: String(value) })),
    review,
    form,
    c: dividend,
    nounIndex,
  };
}
