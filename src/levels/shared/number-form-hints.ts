// Hint rungs 2-3 for the number and sequence skills, picked by the form of the question the
// child is on (the story and the step prompt), not by the skill name alone: one skill asks
// several kinds of question. Keys are bare, in the number table; the caller picks the table.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { NumberHintKey } from './number-hint-strings';
import type { ReasoningStringKey } from './reasoning-round-strings';

export type NumberRungs = readonly [
  look: ReasoningStringKey | NumberHintKey,
  plan: ReasoningStringKey | NumberHintKey,
];

const pair = (look: NumberRungs[0], plan: NumberRungs[1]): NumberRungs => [look, plan];

/** I, V or X on its own: the general Roman rule would state its value outright. */
function singleRoman(item: PracticeItem): boolean {
  const params = item.story.params ?? {};
  if (item.story.key === 'romanToNumber') return ['I', 'V', 'X'].includes(String(params.roman));
  if (item.story.key === 'numberToRoman') return [1, 5, 10].includes(Number(params.n));
  return false;
}

/** The number skills this ladder covers; the pinned compare skill keeps the neutral ladder. */
export const NUMBER_HINT_SKILLS: ReadonlySet<string> = new Set([
  'num-read-write-1000',
  'num-place-value-1000',
  'num-neighbors-1000',
  'num-order-1000',
  'num-sequence-1000',
  'num-read-write-10000',
  'num-place-value-10000',
  'num-compare-10000',
  'num-order-10000',
  'num-read-write-100000',
  'num-expand-100000',
  'num-compare-100000',
  'num-order-100000',
  'round-tens',
  'round-hundreds',
  'round-thousands',
  'round-ten-thousands',
  'round-which-place',
  'roman-to-number',
  'number-to-roman',
  'roman-sequence',
  'pattern-add',
  'pattern-sub',
  'choose-all-correct',
]);

const COMPARE_SUM_STORIES: ReadonlySet<string> = new Set([
  'compareExpr',
  'compareBooksExpr',
  'compareSeatsExpr',
  'compareSum',
]);

const ORDER_DESC_STORIES: ReadonlySet<string> = new Set(['orderDesc', 'orderPopDesc']);

export function numberFormHint(item: PracticeItem, stepIndex: number): NumberRungs | null {
  if (!NUMBER_HINT_SKILLS.has(item.skillId)) return null;
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const story = item.story.key;
  const large = !item.skillId.endsWith('-1000');
  switch (ask) {
    case 'askReading':
      return large
        ? pair('lookReadLarge', 'planReadLarge')
        : pair('lookReadSmall', 'planReadSmall');
    case 'askWrite':
      if (story === 'roundAsk') return pair('lookRound', 'planRound');
      if (story === 'expandReverse') return pair('lookExpandReverse', 'planExpandReverse');
      if (story.startsWith('matchParts')) return pair('lookPartsWrite', 'planPartsWrite');
      return large
        ? pair('lookWriteLarge', 'planWriteLarge')
        : pair('lookWriteSmall', 'planWriteSmall');
    case 'askDigit':
      return pair('lookDigitPlace', 'planDigitPlace');
    case 'askExpanded':
      return pair('lookExpandSum', 'planExpandSum');
    case 'askPrev':
      return pair('lookNeighborPrev', 'planNeighborPrev');
    case 'askPrevPage':
      return pair('lookPagePrev', 'planPagePrev');
    case 'askNext':
      return pair('lookNeighborNext', 'planNeighborNext');
    case 'askNextPage':
      return pair('lookPageNext', 'planPageNext');
    case 'askMissingPage':
      return pair('lookPageTrio', 'planPageTrio');
    case 'askMissing':
      if (story === 'sequenceStepUp') return pair('lookSequenceStepUp', 'planSequenceStepUp');
      if (story === 'sequenceStepDown') return pair('lookSequenceStepDown', 'planSequenceStepDown');
      if (story.startsWith('neighbors')) return pair('lookConsecutive', 'planTrioNext');
      return pair('lookConsecutive', 'planSequenceOne');
    case 'askMissingLabel':
      if (story === 'sequenceStepUp') return pair('lookSequenceStepUp', 'planSequenceStepUp');
      if (story === 'sequenceStepDown') return pair('lookSequenceStepDown', 'planSequenceStepDown');
      if (story === 'consecutiveFromFirst') return pair('lookConsecutive', 'planConsecutiveFrom');
      if (story === 'consecutiveToLast') return pair('lookConsecutive', 'planConsecutiveTo');
      return pair('lookConsecutive', 'planSequenceTwoGaps');
    case 'askTickLabel':
      return pair('lookTickMarks', 'planTickMarks');
    case 'askCompare':
      return COMPARE_SUM_STORIES.has(story)
        ? pair('lookCompareSum', 'planCompareNumbers')
        : pair('lookCompareNumbers', 'planCompareNumbers');
    case 'askAllDigits':
      return pair('lookMissingDigitCompare', 'planMissingDigitCompare');
    case 'askOrder':
      return ORDER_DESC_STORIES.has(story)
        ? pair('lookOrderDesc', 'planOrderDesc')
        : pair('lookOrderAsc', 'planOrderAsc');
    case 'askLast':
      return ORDER_DESC_STORIES.has(story)
        ? pair('lookOrderDesc', 'planOrderLast')
        : pair('lookOrderAsc', 'planOrderLast');
    case 'askMax':
      return pair('lookCompareExtreme', 'planMaxNumber');
    case 'askMin':
      return pair('lookCompareExtreme', 'planMinNumber');
    case 'askCardsLargest':
    case 'askLargest':
      return pair('lookCardsLargest', 'planCardsLargest');
    case 'askCardsSmallest':
    case 'askSmallest':
      return String(item.story.params?.digits ?? '').includes('0')
        ? pair('lookCardsSmallestZero', 'planCardsSmallestZero')
        : pair('lookCardsSmallest', 'planCardsSmallest');
    case 'askFill':
      return pair('lookExpandFill', 'planExpandFill');
    case 'askWhichNumber':
      return pair('lookDigitRiddle', 'planDigitRiddle');
    case 'isAnTrue':
      return pair('lookExpandVerdict', 'planExpandVerdict');
    case 'askSum':
      return pair('lookExpandAdd', 'planExpandAdd');
    case 'askRound':
      if (story !== 'romanToNumber') return pair('lookRound', 'planRound');
      return singleRoman(item)
        ? pair('lookRomanSingle', 'planRomanSingle')
        : pair('lookRoman', 'planRomanRead');
    case 'askPlace':
      return pair('lookRoundPlace', 'planRoundPlace');
    case 'askRoman':
      if (story === 'romanSequence') return pair('lookRomanSequence', 'planRomanSeqRoman');
      return singleRoman(item)
        ? pair('lookRomanSingle', 'planRomanSingle')
        : pair('lookRoman', 'planRomanWrite');
    case 'askMissingArabic':
      return pair('lookRomanSequence', 'planRomanSeqArabic');
    case 'askTerm':
      return item.skillId === 'pattern-sub'
        ? pair('lookPatternSub', 'planPatternSub')
        : pair('lookPatternAdd', 'planPatternAdd');
    case 'pickAllTrue':
      return pair('lookChooseAll', 'planChooseAll');
    default:
      return null;
  }
}
