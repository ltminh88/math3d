// Hint rungs 2-3 for the arithmetic skills, picked by the question on screen: the story and
// the prompt of the child's step, not the skill name alone (one skill asks several kinds).
// Null outside the group, so the caller keeps its own ladder.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ArithmeticHintKey } from './arithmetic-hint-strings';
import { wordProblemHint } from './arithmetic-wp-form-hints';
import type { ReasoningStringKey } from './reasoning-round-strings';

export type ArithmeticRungs = readonly [
  look: ReasoningStringKey | ArithmeticHintKey,
  plan: ReasoningStringKey | ArithmeticHintKey,
];

const pair = (look: ArithmeticRungs[0], plan: ArithmeticRungs[1]): ArithmeticRungs => [look, plan];

/** Skills of the group. */
const SKILLS: ReadonlySet<string> = new Set([
  'add-sub-mental-round',
  'add-sub-1000',
  'add-sub-1000-wp',
  'add-sub-1000-chain',
  'add-4digit',
  'sub-4digit',
  'add-sub-10000-wp',
  'add-5digit',
  'sub-5digit',
  'add-sub-100000-wp',
  'add-sub-find-error',
  'add-missing-digit',
  'mul-2d-1d',
  'mul-tens-mental',
  'mul-2d-1d-wp',
  'div-2d-1d',
  'div-2d-1d-remainder',
  'div-tens-mental',
  'div-2d-1d-wp',
  'mul-3d-1d',
  'mul-hundreds-mental',
  'mul-3d-1d-wp',
  'div-3d-1d',
  'div-3d-1d-remainder',
  'div-hundreds-mental',
  'div-reduce-times',
  'mul-div-find-error',
  'mul-4d-1d',
  'mul-thousands-mental',
  'div-4d-1d',
  'div-4d-1d-remainder',
  'div-thousands-mental',
  'mul-5d-1d',
  'div-5d-1d',
  'div-5d-1d-remainder',
  'mul-div-large-wp',
  'add-sub-bug-choice',
  'add-sub-true-false',
  'add-sub-compare-estimate',
  'add-sub-number-line',
  'add-sub-bar-model-wp',
  'add-sub-column',
  'add-sub-match',
  'add-sub-10000-bug-choice',
  'add-sub-100000-bug-choice',
  'mul-div-zero-one',
  'table-facts-compare',
]);

const column = (op: unknown): ArithmeticRungs =>
  op === '−' ? pair('lookColumnSub', 'planColumnSub') : pair('lookColumnAdd', 'planColumnAdd');

/** "? + 5 = 9", "9 − ? = 4", "□ × 5 = 55", "55 : □ = 11": the missing number's own rule. */
function missingNumber(text: string): ArithmeticRungs {
  const [x = '', op = ''] = text.split(' ');
  // The check rung names the blank the child sees: a □ box is not a dấu ?.
  const check = text.includes('□') ? 'planTryBox' : 'planUnknown';
  if (op === '+') return pair('lookMissingAddend', 'planMissingAddend');
  if (op === '−')
    return x === '?' || x === '□'
      ? pair('lookMissingMinuend', text.includes('□') ? check : 'planMissingMinuend')
      : pair('lookMissingSubtrahend', text.includes('□') ? check : 'planMissingSubtrahend');
  if (op === '×') return pair('lookUnknown', check);
  return x === '?' || x === '□' ? pair('lookFindDividend', check) : pair('lookFindDivisor', check);
}

export function arithmeticFormHint(item: PracticeItem, stepIndex: number): ArithmeticRungs | null {
  if (!SKILLS.has(item.skillId)) return null;
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const { key: story, params } = item.story;
  const op = params?.op;
  if (ask === 'askCarry') return pair('lookCarry', 'planCarry');
  // “Viết chữ số nào?” is about this one column, carry or borrow included,
  // not about setting the whole calculation out.
  if (ask.startsWith('columnDigit')) {
    if (op !== '−') return pair('lookColumnDigitAdd', 'planColumnDigitAdd');
    // "10 − 1 − 9": the middle 1 is what this column lent to the right, so
    // the plan takes it away first; two numbers just subtract top minus bottom.
    const text = String(playableSteps(item)[stepIndex]?.prompt.params?.text ?? '');
    return pair(
      'lookColumnDigitSub',
      text.split('−').length > 2 ? 'planColumnDigitSubLent' : 'planColumnDigitSub',
    );
  }
  if (ask.startsWith('askBorrow')) return pair('lookBorrow', 'planBorrow');
  if (story === 'columnCalc') return column(op);
  if (story === 'mentalRoundCalc') return pair('lookMentalRound', 'planMentalRound');
  if (story === 'mentalCheck')
    return ask === 'askCorrect'
      ? pair('lookMentalRound', 'planMentalRound')
      : pair('lookMentalCheck', 'planMentalCheck');
  if (story === 'mentalMissing') {
    const expr = String(params?.expr ?? '');
    // Three numbers with ? last (“300 + 450 − ? = 250”): the two-number rule
    // reads only the first sign and leads to the wrong missing number.
    return expr.split(' ').length >= 7
      ? pair('lookMentalMissingThree', 'planMentalMissingThree')
      : missingNumber(expr);
  }
  if (story === 'mentalCalc') {
    const expr = String(params?.expr ?? '');
    // "22 × □ = 88": 88 : 22 is not taught yet, so the one digit is found by trying.
    if (item.skillId === 'mul-2d-1d' && ask === 'askMissingDigit')
      return pair('lookUnknownDigit', 'planUnknownDigit');
    if (ask !== 'askResult') return missingNumber(expr);
    if (expr.includes('×')) return pair('lookMentalMul', 'planMentalMul');
    if (expr.includes(':')) return pair('lookMentalDiv', 'planMentalDiv');
    return pair('lookMentalRound', 'planMentalRound');
  }
  if (story.startsWith('error')) {
    if (ask !== 'askCorrect') return pair('lookFindError', 'planFindError');
    if (item.skillId === 'mul-div-zero-one')
      return story === 'errorDiv'
        ? pair('lookZeroOneDiv', 'planZeroOneDiv')
        : pair('lookZeroOneMul', 'planZeroOneMul');
    // The mental skills (10 × 9, 90 : 3) are worked in the head, not set out
    // in columns; only the column skills get the column pair.
    if (item.skillId.endsWith('-mental') && (story === 'errorMul' || story === 'errorDiv'))
      return story === 'errorDiv'
        ? pair('lookMentalDiv', 'planMentalDiv')
        : pair('lookMentalMul', 'planMentalMul');
    if (story === 'errorMul') return pair('lookMulColumn', 'planMulColumn');
    if (story === 'errorDiv') return pair('lookDivColumn', 'planDivColumn');
    return column(story === 'errorSub' ? '−' : '+');
  }
  if (story.startsWith('missingDigit') && story !== 'missingDigitEq' && story !== 'missingDigitsEq')
    return pair('lookMissingDigit', 'planMissingDigit');
  if (story === 'missingDigitEq' || story === 'missingDigitsEq')
    return item.skillId.startsWith('div-')
      ? pair('lookMissingDigitDiv', 'planMissingDigitDiv')
      : pair('lookMissingDigitMul', 'planMissingDigitMul');
  if (story === 'unknownEq' || story === 'unknownEqFind')
    return missingNumber(String(params?.text ?? ''));
  if (story === 'mulCalc') return pair('lookMulColumn', 'planMulColumn');
  if (story === 'divCalc') return pair('lookDivColumn', 'planDivColumn');
  if (story === 'divRemainderCalc')
    return ask === 'askRemainder'
      ? pair('lookDivRem', 'planRemainder')
      : pair('lookDivRem', 'planDivRem');
  if (story === 'divRemPick') return pair('lookRemCheck', 'planRemCheck');
  if (story === 'divDigitsFirst') return pair('lookQuotientDigits', 'planQuotientDigits');
  if (story === 'checkFindDividend') return pair('lookFindDividend', 'planFindDividendShort');
  if (story === 'reduceTimesOp') return pair('lookReduceTimes', 'planReduceTimes');
  if (story === 'wpReduceTimes') return pair('lookReduceWp', 'planReduceWp');
  if (story === 'addCalc' || story === 'subCalc')
    return ask === 'askChooseResult'
      ? pair('lookBugChoice', 'planBugChoice')
      : column(story === 'subCalc' ? '−' : '+');
  if (story === 'threeSumCalc')
    return op === '−'
      ? pair('lookThreeSub', 'planThreeCalc')
      : pair('lookThreeAdd', 'planThreeCalc');
  if (story.startsWith('bracketExpr')) return pair('lookBracket', 'planBracket');
  if (story === 'compareResults') return pair('lookCompareResults', 'planCompareResults');
  if (story === 'pickExtreme4' || story === 'wpCompareLarge')
    return pair('lookPickExtreme', ask === 'askMinResult' ? 'planPickSmallest' : 'planPickBiggest');
  if (story === 'filterThresholdStory') return pair('lookFilter', 'planFilter');
  if (story === 'estimateCalc') return pair('lookEstimate', 'planEstimate');
  if (story === 'compareCalc') return pair('lookCompareCalc', 'planCompareCalc');
  if (story.startsWith('numberLine')) return pair('lookNumberLine', 'planNumberLine');
  if (story.startsWith('barModel')) {
    if (ask === 'askUnknownBar') return pair('lookBarUnknown', 'planBarUnknown');
    // The step asks which sign to pick, so neither rung may name the
    // operation: one shared pair for the total and for a part.
    if (ask === 'askBarOpTotal' || ask === 'askBarOpPart') return pair('lookBarOp', 'planBarOp');
    if (ask === 'askUnknownPart') return pair('lookBarPart', 'planBarPart');
    return pair('lookWpAdd', 'planWpAdd');
  }
  if (story.startsWith('match')) return pair('lookMatch', 'planMatch');
  if (story.startsWith('zeroOne')) {
    // The missing-number form mixes × and : (“□ : 7 = 0”), so the rule follows
    // the sign in the question, not a fixed multiplication rule.
    if (story === 'zeroOneMissing')
      return String(params?.expr ?? '').includes(':')
        ? pair('lookZeroOneDiv', 'planZeroOneMissing')
        : pair('lookZeroOneMul', 'planZeroOneMissing');
    return op === ':'
      ? pair('lookZeroOneDiv', 'planZeroOneDiv')
      : pair('lookZeroOneMul', 'planZeroOneMul');
  }
  if (story.startsWith('cmp')) return pair('lookTableTeam', 'planTableTeam');
  if (story === 'tableCompare') return pair('lookTableCompare', 'planTableCompare');
  if (story === 'factorPairStory') return pair('lookFactorPair', 'planFactorPair');
  if (story === 'gridReadStory') return pair('lookGridRead', 'planGridRead');
  return wordProblemHint(story, ask, stepIndex);
}
