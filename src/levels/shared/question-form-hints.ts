// Hint rungs 2-3 picked by what the question asks (pure), for skills that ask several kinds of
// question: the skill's one rule would fit only some of them. Null when the skill's rule fits.
import { skillEntry } from '../../learning/skill-catalog';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { type ArithmeticRungs, arithmeticFormHint } from './arithmetic-form-hints';
import { type ExpressionRungs, expressionFormHint } from './expression-form-hints';
import { type MixedRungs, mixedFormHint } from './mixed-form-hints';
import { type NumberRungs, numberFormHint } from './number-form-hints';
import { readAndBuyFormHint } from './read-and-buy-form-hints';
import { type ReasoningRungs, timeFormHint } from './time-form-hints';

type Rungs = ArithmeticRungs | ExpressionRungs | MixedRungs | NumberRungs | ReasoningRungs;

/** `? : n = q` misses the dividend, `p : ? = q` the divisor; a product misses a factor. */
function missingNumberRungs(ask: string, text: string): ReasoningRungs | null {
  // "? × 5 = 21 + 35": the side without "?" is worked out first.
  if (ask === 'askPart') return ['lookOtherSide', 'planAddOtherSide'];
  if (text.startsWith('? : ')) return ['lookFindDividend', 'planUnknown'];
  if (text.includes(' : ? ')) return ['lookFindDivisor', 'planUnknown'];
  return null;
}

/** Steps whose own question differs from the skill's final one. */
function stepFormHint(item: PracticeItem, ask: string): ReasoningRungs | null {
  // Roman numerals are read, not counted in fives; rung 2 keeps the clock rule.
  if (item.skillId === 'roman-clock-hour' && ask === 'askClock')
    return ['lookClock', 'planRomanClock'];
  // Judging Nam's claim and working out the fixing number are different questions.
  if (item.skillId === 'tf-explain')
    return ask === 'isItTrue' ? ['lookClaim', 'planClaim'] : ['lookClaimFix', 'planClaimFix'];
  return null;
}

export function questionFormHint(item: PracticeItem, stepIndex: number): Rungs | null {
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const { key: story, params } = item.story;
  const step = stepFormHint(item, ask);
  if (step) return step;
  if (skillEntry(item.skillId)?.family === 'time') return timeFormHint(ask, item.story);
  if (item.skillId === 'unknown-mul-div')
    return missingNumberRungs(ask, String(params?.text ?? ''));
  if (item.skillId.startsWith('expr-')) return expressionFormHint(item, stepIndex);
  // Only + and − in the sum: no brackets, and nothing to multiply first.
  if (item.skillId === 'add-sub-1000-chain' && story === 'chainCalc')
    return ['lookLeftToRight', 'planLeftToRight'];
  return (
    arithmeticFormHint(item, stepIndex) ??
    mixedFormHint(item, stepIndex) ??
    readAndBuyFormHint(item, stepIndex) ??
    numberFormHint(item, stepIndex)
  );
}
