// Slips with the calculation that fits a story, brackets, and the words of a comparison.
import { COMPARE_CONTEXTS } from '../reasoning/word-problem-compare-contexts';
import { each, type Slip, type SlipTable, saying, told } from './wrong-answer-slip-types';

const calculation = ({ wrongLabel }: Slip) => String(wrongLabel.params?.text ?? '');
const timesOrDivide = (text: string) => /[×:]/.test(text);

/** Some shops keep their fruit in crates instead of boxes. */
const inCrates = ({ story }: Slip) => story.endsWith('Crates');

/** "Has fewer", and the child adds the difference: that is no part of this story. */
function partOfTheStory(slip: Slip) {
  const turnedRound = slip.story.startsWith('wpLess') && !calculation(slip).includes('−');
  return turnedRound ? 'slipMoreOrFewer' : 'slipPartOfTheStory';
}

function added(slip: Slip) {
  if (slip.story.startsWith('wpTimesThen')) return saying('slipTimesIsNotMore', 'n')(slip);
  if (slip.story === 'exprStoryEat') return 'slipBagsPlusThings';
  return inCrates(slip) ? 'slipCratesPlusThings' : 'slipBoxesPlusThings';
}

function tookAway(slip: Slip) {
  if (slip.story.startsWith('wpDivideThen')) return saying('slipDividedIsNotFewer', 'n')(slip);
  return 'slipSharingIsNotLess';
}

function turnedRound(slip: Slip) {
  const { story } = slip;
  if (story.startsWith('wpDivideThen')) return 'slipFewerNotMore';
  if (story.startsWith('wpUnitThenTimes'))
    return inCrates(slip) ? 'slipOneCrateFirst' : 'slipOneBoxFirst';
  return story === 'exprBracketsStorySub' ? 'slipGivenAwayIsLess' : 'slipSharedIsLess';
}

const otherStep = ({ story }: Slip) =>
  /^wp(More|Less)/.test(story) ? 'slipMoreOrFewer' : 'slipTellTheStory';

/** "Take 6 from 24" and "24 made 6 times smaller" both shrink 24; the other two make it grow. */
const shouldShrink = (slip: Slip) =>
  slip.wrong > told(slip, 'a') ? saying('slipShouldShrink', 'a')(slip) : null;
const shouldGrow = (slip: Slip) =>
  slip.wrong < told(slip, 'a') ? saying('slipShouldGrow', 'a')(slip) : null;

const FROM_ONE_NUMBER = {
  ...each(['askBotN', 'askGiamN'], shouldShrink),
  ...each(['askThemN', 'askGapN'], shouldGrow),
};
const DIVIDEND = { askDividend: saying('slipDividendCheck', 'a', 'b') };

/** Only the first tier shows buttons, and a class, a garden, a stall or a shop, which start at
 * ten things, are too full for it. */
const WITH_BUTTONS = COMPARE_CONTEXTS.filter(({ min = 2 }) => min < 10);

export const STORY_SLIPS: SlipTable = {
  'one-step-only': { pickExpr: partOfTheStory },
  'add-instead-of-times': { pickExpr: added },
  'minus-instead-of-divide': { pickExpr: tookAway },
  'bot-not-giam': { askWhichCalc: saying('slipTimesSmaller', 'b') },
  'difference-not-quotient': each(
    ['askTimes', ...WITH_BUTTONS.map((context) => context.askTimes)],
    'slipAskedTimes',
  ),
  'quotient-not-difference': each(
    ['askMore', ...WITH_BUTTONS.map((context) => context.askMore)],
    'slipAskedMore',
  ),
  'ignore-brackets': {
    pickExpr: (slip) =>
      timesOrDivide(calculation(slip)) ? 'slipBracketsNeeded' : 'slipBracketsGiven',
    askValue: 'slipBracketsFirst',
  },
  'wrong-inverse': {
    pickExpr: turnedRound,
    askWhichCalc: 'slipSmallerNotBigger',
    askBarOpPart: 'slipPartIsSmaller',
    askBarOpTotal: 'slipTotalIsBigger',
    ...DIVIDEND,
    ...FROM_ONE_NUMBER,
  },
  'wrong-step': {
    pickExpr: otherStep,
    askWhichCalc: 'slipSmallerNotBigger',
    ...DIVIDEND,
    ...FROM_ONE_NUMBER,
  },
};
