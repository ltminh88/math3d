// Hint ladder of the old levels' reasoning round (pure): 1 encourage, 2 the picture, 3 the strategy
// plus the operation of the step the child is on, with "?" where its result goes. A hint never
// states the current step's answer; it only reuses numbers already on screen (the story, the
// prompts and the answers of the steps already done).
import { grade1Hint } from '../../grade1/grade1-hints';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { type ArithmeticHintKey, isArithmeticHintKey, tah } from './arithmetic-hint-strings';
import { isMixedHintKey, trm } from './mixed-hint-strings';
import { isNumberHintKey, trn } from './number-hint-strings';
import { questionFormHint } from './question-form-hints';
import { familyHint, usesExpressionHints } from './reasoning-family-hints';
import { type ReasoningStringKey, trr } from './reasoning-round-strings';
import { stepOperation } from './step-operation';

type Key = ReasoningStringKey;

/** A rung key lives in exactly one table: arithmetic, mixed, number or reasoning. */
const rungText = (key: string): string => {
  if (isArithmeticHintKey(key)) return tah(key);
  if (isMixedHintKey(key)) return trm(key);
  return isNumberHintKey(key) ? trn(key) : trr(key as Key);
};

const HINTS: Readonly<Record<string, readonly [look: Key, plan: Key]>> = {
  'wp-times-then-add': ['lookWp', 'planTimesAdd'],
  'wp-divide-then-add': ['lookWpReduce', 'planDivideAdd'],
  'wp-more-less-then-total': ['lookCompare', 'planMoreLessTotal'],
  'wp-unit-then-times': ['lookUnit', 'planUnit'],
  'wp-times-compare': ['lookTimesCompare', 'planTimesCompare'],
  'wp-difference-compare': ['lookCompare', 'planMoreCompare'],
  'pattern-skip-count': ['lookPattern', 'planPattern'],
  'div-rem-floor': ['lookDiv', 'planFloor'],
  'div-rem-ceil': ['lookDiv', 'planCeil'],
  'unknown-mul-div': ['lookUnknown', 'planUnknown'],
  'expr-brackets': ['lookExpr', 'planExpr'],
  'expr-order': ['lookExpr', 'planExpr'],
  'tf-explain': ['lookClaim', 'planClaim'],
};

/** M8: hints for a second shape, keyed by its story (the skill's other shapes keep theirs). */
const STORY_HINTS: Readonly<Record<string, readonly [look: Key, plan: Key]>> = {
  checkFindDividend: ['lookFindDividend', 'planFindDividend'],
  divDigitsFirst: ['lookQuotientDigits', 'planQuotientDigits'],
  divRemPick: ['lookRemCheck', 'planRemCheck'],
  reduceTimesOp: ['lookReduceTimes', 'planReduceTimes'],
};

/** The ones column is worked out first: no 1 was carried to it and it lent none, so none is named. */
const ONES_COLUMN: Readonly<Record<string, ArithmeticHintKey>> = {
  lookColumnDigitAdd: 'lookOnesDigitAdd',
  // Whether to borrow was asked before: the number on top has its ten already ("12 − 7").
  lookColumnDigitSub: 'lookOnesDigitSub',
};

/** A later column with only two numbers in it: nothing was carried to it and it lent nothing. */
const TWO_NUMBERS_COLUMN: Readonly<Record<string, ArithmeticHintKey>> = {
  lookColumnDigitAdd: 'lookTwoDigitsAdd',
  lookColumnDigitSub: 'lookTwoDigitsSub',
};

function twoNumbersInColumn(item: PracticeItem, stepIndex: number): boolean {
  const prompt = playableSteps(item)[stepIndex]?.prompt;
  return (
    (prompt?.key ?? '').startsWith('columnDigit') &&
    String(prompt?.params?.text ?? '').split(/[+−]/).length === 2
  );
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The expression with its first worked part replaced by that part's value ("49 × 2").
 * Shared with the cave, whose later-step rung 3 shows the same remaining calculation. */
export function afterPart(text: string, part: string, value: number): string {
  if (text.includes(`(${part})`)) return text.replace(`(${part})`, String(value));
  return text.replace(new RegExp(`(^|[^\\d])${escapeRegExp(part)}(?!\\d)`), `$1${value}`);
}

/** The current number step's operation with "?" for its result, or null (choices, verdicts). */
function hintStepOperation(item: ReasoningItem, stepIndex: number): string | null {
  const steps = playableSteps(item);
  const step = steps[stepIndex];
  if (step?.kind !== 'number') return null;
  // Two-step and compare word problems share their step operation with the cave.
  const shared = stepOperation(item, stepIndex);
  if (shared) return `${shared} = ?`;
  const story = item.story.params ?? {};
  const before = steps[stepIndex - 1];
  const done = before?.kind === 'number' ? before.answer : null;
  switch (item.skillId) {
    case 'div-rem-floor': {
      const { total, per } = story;
      // The first number asked for is the quotient, whether it counts boxes, groups or pieces.
      if (stepIndex === 0) return trr('opDivRem', { total: total ?? '', per: per ?? '' });
      return done === null ? null : `${total} − ${per} × ${done} = ?`;
    }
    case 'div-rem-ceil':
      if (step.prompt.key !== 'askFull') return null;
      return trr('opDivRem', { total: story.total ?? '', per: story.per ?? '' });
    case 'expr-brackets':
    case 'expr-order': {
      if (step.prompt.key === 'askPart') return `${step.prompt.params?.text} = ?`;
      const part = before?.prompt.params?.text;
      const text = story.text;
      if (done === null || typeof part !== 'string' || typeof text !== 'string') return null;
      return `${afterPart(text, part, done)} = ?`;
    }
    default:
      return null;
  }
}

/** Hint text for `rung` (1-3) while the child is on playable step `stepIndex`. */
export function reasoningHint(item: PracticeItem, rung: number, stepIndex: number): string {
  const ownHint = grade1Hint(item, rung, stepIndex);
  if (ownHint !== null) return ownHint;
  const story = item.story.key.startsWith('chainShop');
  const pair =
    questionFormHint(item, stepIndex) ??
    HINTS[item.skillId] ??
    STORY_HINTS[item.story.key] ??
    (!story && usesExpressionHints(item.skillId) ? (['lookExpr', 'planExpr'] as const) : undefined);
  if (rung <= 1) return trr('encourage');
  if (!pair) return familyHint(item, rung === 2 ? 2 : 3, stepIndex);
  const [look, plan] = pair;
  const stepKey = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const compare = item.skillId === 'wp-times-compare' || item.skillId === 'wp-difference-compare';
  // The compare skills ask the other question first at the top tier, so the
  // look and the plan follow the step's question: "how many more" gets the
  // neutral bar look and subtracts, "how many times" divides.
  if (rung === 2) {
    // Only the box story packs into boxes; groups, rope and cars take the part wording.
    if (look === 'lookDiv' && item.story.key !== 'divRemFloor') return rungText('lookDivPart');
    if (stepKey === 'columnDigitOnes') return rungText(ONES_COLUMN[look] ?? look);
    if (twoNumbersInColumn(item, stepIndex)) return rungText(TWO_NUMBERS_COLUMN[look] ?? look);
    return rungText(compare && stepKey.startsWith('askMore') ? 'lookCompare' : look);
  }
  const planKey = compare
    ? stepKey.startsWith('askMore')
      ? 'planMoreCompare'
      : 'planTimesCompare'
    : // "One more car" is the next question: here it would be counted among the full ones.
      stepKey === 'askFull'
      ? 'planFullCars'
      : plan;
  // A bracketed expression works the brackets first, not multiplication first.
  const bracketed =
    planKey === 'planExpr' &&
    (item.skillId === 'expr-brackets' || String(item.story.params?.text ?? '').includes('('));
  const op = hintStepOperation(item, stepIndex);
  const planText = rungText(bracketed ? 'planExprBrackets' : planKey);
  return op ? `${planText} ${trr('thisStep', { op })}` : planText;
}
