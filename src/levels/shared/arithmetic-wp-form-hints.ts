// Word-problem hint rungs for the arithmetic skills, picked by what the step asks: the
// same story can ask for the total, the leftover or the boxes needed, and each question
// has its own rule. Null when no word-problem rule fits, so the caller keeps its ladder.
import type { ArithmeticHintKey } from './arithmetic-hint-strings';

type Rungs = readonly [look: ArithmeticHintKey, plan: ArithmeticHintKey];

const pair = (look: ArithmeticHintKey, plan: ArithmeticHintKey): Rungs => [look, plan];

export function wordProblemHint(story: string, ask: string, stepIndex: number): Rungs | null {
  if (ask === 'askMore' || ask === 'askFewer') return pair('lookWpCompare', 'planWpCompare');
  if (ask.startsWith('askNeed')) return pair('lookWpNeed', 'planWpNeed');
  if (ask === 'askStart')
    return story.includes('Sub')
      ? pair('lookWpStartSub', 'planWpStartSub')
      : pair('lookWpStartAdd', 'planWpStartAdd');
  // “Cần ít nhất bao nhiêu hộp/túi để đựng hết?” always rounds up: the leftover
  // still needs a box or bag, at the first step as much as at the last. The
  // full-groups pair would leave the child one box short whenever there is a
  // remainder, which is every item of this kind.
  if (ask === 'askBoxes' || ask === 'askGroups')
    return pair('lookWpBoxesNeeded', 'planWpBoxesNeeded');
  if (story.startsWith('wpTwoStep') || story.startsWith('chainShop'))
    return stepIndex === 0
      ? pair('lookWpTwoFirst', 'planWpTwoFirst')
      : pair('lookWpTwoSecond', 'planWpTwoSecond');
  // Batches or lots of the same size are equal groups, not “gấp mấy lần”; only
  // the second step, taking a part away from the total just found, subtracts.
  if (story.startsWith('wpMulThenSub'))
    return stepIndex === 0
      ? pair('lookWpMulGroups', 'planWpMulGroups')
      : pair('lookWpMulThenSub', 'planWpMulThenSub');
  if (story.startsWith('wpMulTimes')) return pair('lookWpMulTimes', 'planWpMulTimes');
  if (story.startsWith('wpMul')) return pair('lookWpMulGroups', 'planWpMulGroups');
  if (story === 'wpDivShare' || story === 'wpDivPlates')
    return pair('lookWpDivShare', 'planWpDivShare');
  if (ask === 'askLeftover') return pair('lookWpLeftover', 'planWpLeftover');
  if (story.startsWith('wpDiv')) return pair('lookWpDivGroups', 'planWpDivGroups');
  if (ask === 'askSpent') return pair('lookWpSpent', 'planWpSpent');
  if (ask === 'askChange') return pair('lookWpChange', 'planWpChange');
  if (story.startsWith('wpAdd')) return pair('lookWpAdd', 'planWpAdd');
  if (story.startsWith('wpSub')) return pair('lookWpSub', 'planWpSub');
  return null;
}
