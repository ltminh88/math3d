// Hint rungs 2-3 for the arithmetic skills, picked by the question on screen: the story and
// the prompt of the child's step, not the skill name alone (one skill asks several kinds).
// Null outside the group, so the caller keeps its own ladder.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ArithmeticHintKey } from './arithmetic-hint-strings';
import type { ReasoningStringKey } from './reasoning-round-strings';

export type ArithmeticRungs = readonly [
  look: ReasoningStringKey | ArithmeticHintKey,
  plan: ReasoningStringKey | ArithmeticHintKey,
];

const pair = (look: ArithmeticRungs[0], plan: ArithmeticRungs[1]): ArithmeticRungs => [look, plan];

/** Skills of the group; the one pinned to the neutral line by an older test stays out. */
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
  if (op === '+') return pair('lookMissingAddend', 'planMissingAddend');
  if (op === '−')
    return x === '?' || x === '□'
      ? pair('lookMissingMinuend', 'planMissingMinuend')
      : pair('lookMissingSubtrahend', 'planMissingSubtrahend');
  if (op === '×') return pair('lookUnknown', 'planUnknown');
  return x === '?' || x === '□'
    ? pair('lookFindDividend', 'planUnknown')
    : pair('lookFindDivisor', 'planUnknown');
}

/** Word problems, by what the step asks. */
function wordProblem(story: string, ask: string, stepIndex: number): ArithmeticRungs | null {
  if (ask === 'askMore' || ask === 'askFewer') return pair('lookWpCompare', 'planWpCompare');
  if (ask.startsWith('askNeed')) return pair('lookWpNeed', 'planWpNeed');
  if (ask === 'askStart')
    return story.includes('Sub')
      ? pair('lookWpStartSub', 'planWpStartSub')
      : pair('lookWpStartAdd', 'planWpStartAdd');
  if (story.startsWith('wpTwoStep') || story.startsWith('chainShop'))
    return stepIndex === 0
      ? pair('lookWpTwoFirst', 'planWpTwoFirst')
      : pair('lookWpTwoSecond', 'planWpTwoSecond');
  if (story.startsWith('wpMulThenSub'))
    return stepIndex === 0
      ? pair('lookWpMulTimes', 'planWpMulTimes')
      : pair('lookWpMulThenSub', 'planWpMulThenSub');
  if (story.startsWith('wpMulTimes')) return pair('lookWpMulTimes', 'planWpMulTimes');
  if (story.startsWith('wpMul')) return pair('lookWpMulGroups', 'planWpMulGroups');
  if (story === 'wpDivShare' || story === 'wpDivPlates')
    return pair('lookWpDivShare', 'planWpDivShare');
  if (ask === 'askLeftover') return pair('lookWpLeftover', 'planWpLeftover');
  if (ask === 'askBoxes' && stepIndex > 0) return pair('lookWpBoxesNeeded', 'planWpBoxesNeeded');
  if (story.startsWith('wpDiv')) return pair('lookWpDivGroups', 'planWpDivGroups');
  if (ask === 'askSpent') return pair('lookWpSpent', 'planWpSpent');
  if (ask === 'askChange') return pair('lookWpChange', 'planWpChange');
  if (story.startsWith('wpAdd')) return pair('lookWpAdd', 'planWpAdd');
  if (story.startsWith('wpSub')) return pair('lookWpSub', 'planWpSub');
  return null;
}

export function arithmeticFormHint(item: PracticeItem, stepIndex: number): ArithmeticRungs | null {
  if (!SKILLS.has(item.skillId)) return null;
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const { key: story, params } = item.story;
  const op = params?.op;
  if (ask === 'askCarry') return pair('lookCarry', 'planCarry');
  if (ask.startsWith('askBorrow')) return pair('lookBorrow', 'planBorrow');
  if (story === 'columnCalc') return column(op);
  if (story === 'mentalRoundCalc') return pair('lookMentalRound', 'planMentalRound');
  if (story === 'mentalCheck')
    return ask === 'askCorrect'
      ? pair('lookMentalRound', 'planMentalRound')
      : pair('lookMentalCheck', 'planMentalCheck');
  if (story === 'mentalMissing') return missingNumber(String(params?.expr ?? ''));
  if (story === 'mentalCalc') {
    const expr = String(params?.expr ?? '');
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
    return pair('lookPickExtreme', 'planPickExtreme');
  if (story === 'filterThresholdStory') return pair('lookFilter', 'planFilter');
  if (story === 'estimateCalc') return pair('lookEstimate', 'planEstimate');
  if (story === 'compareCalc') return pair('lookCompareCalc', 'planCompareCalc');
  if (story.startsWith('numberLine')) return pair('lookNumberLine', 'planNumberLine');
  if (story.startsWith('barModel')) {
    if (ask === 'askUnknownBar') return pair('lookBarUnknown', 'planBarUnknown');
    if (ask === 'askBarOpTotal') return pair('lookBarOpTotal', 'planBarOpTotal');
    if (ask === 'askBarOpPart') return pair('lookBarOpPart', 'planBarOpPart');
    if (ask === 'askUnknownPart') return pair('lookBarPart', 'planBarPart');
    return pair('lookWpAdd', 'planWpAdd');
  }
  if (story.startsWith('match')) return pair('lookMatch', 'planMatch');
  if (story.startsWith('zeroOne')) {
    if (story === 'zeroOneMissing') return pair('lookZeroOneMissing', 'planZeroOneMissing');
    return op === ':'
      ? pair('lookZeroOneDiv', 'planZeroOneDiv')
      : pair('lookZeroOneMul', 'planZeroOneMul');
  }
  if (story.startsWith('cmp')) return pair('lookTableTeam', 'planTableTeam');
  if (story === 'tableCompare') return pair('lookTableCompare', 'planTableCompare');
  if (story === 'factorPairStory') return pair('lookFactorPair', 'planFactorPair');
  if (story === 'gridReadStory') return pair('lookGridRead', 'planGridRead');
  return wordProblem(story, ask, stepIndex);
}
