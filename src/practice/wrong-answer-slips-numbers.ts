// Slips with signs, whole numbers, bank notes and fractions.
import { digitsOf } from '../numbers/numbers-ranges';
import { each, type Slip, type SlipTable, saying, told } from './wrong-answer-slip-types';

/** Two printed numbers, never the same; every other story has a calculation on one side at least. */
const TWO_NUMBERS = new Set(['compare', 'compareBooks', 'comparePop', 'compareSeats']);

function compared({ story, wrongLabel }: Slip) {
  if (!TWO_NUMBERS.has(story)) return 'bugCompareEstimate';
  return wrongLabel.key === 'signEq' ? 'slipNotEqual' : 'slipSignOpens';
}

const timesAndPlus = (text: string) => /[×:]/.test(text) && /[+−]/.test(text);

/** Swapping the first two digits of 305 leaves 035: a digit is gone, not only moved. */
function swappedRead(slip: Slip) {
  const digits = digitsOf(told(slip, 'n'));
  const moved = digits[0] === digits[1] || digits[1] !== 0;
  return moved ? 'slipDigitsSwapped' : 'slipReadEachDigit';
}

const vnd = (label: Slip['wrongLabel']) => Number(String(label.params?.s).replace(/\D/g, ''));

function noteZeros({ wrongLabel, rightLabel }: Slip) {
  const [wrong, right] = [vnd(wrongLabel), vnd(rightLabel)];
  if (wrong === right * 10) return 'slipNoteZeroMore';
  return wrong * 10 === right ? 'slipNoteZeroLess' : 'slipNoteRead';
}

/** The parts of the picture are not equal: counting them again would lead nowhere. */
const shaded = (says: 'slipFracCountShaded' | 'slipFracSwapped') => (slip: Slip) =>
  slip.rightLabel.key === 'noEqualParts' ? 'slipFracSameSize' : says;

const picksPicture = (slip: Slip) => slip.story === 'pickStory';

export const NUMBER_SLIPS: SlipTable = {
  'wrong-sign': {
    askCompareSign: ({ story }) =>
      story.includes('CompareMixed') ? 'slipUnitsFirst' : 'bugCompareEstimate',
    askCompareExpr: 'bugCompareEstimate',
    askCompare: compared,
    ...each(['askTeamMoreCakes', 'askTeamMoreCandy', 'askTeamMoreFlowers'], 'slipEachTeam'),
  },
  'left-to-right': {
    askCompareExpr: ({ params }) =>
      [params.left, params.right].some((s) => !String(s).includes('(') && timesAndPlus(String(s)))
        ? 'slipTimesFirstSide'
        : null,
    askValue: ({ params }) => (timesAndPlus(String(params.text)) ? 'slipTimesFirst' : null),
  },
  'off-by-ten': {
    askReading: 'slipReadEachDigit',
    askExpanded: saying('slipExpandAddUp', 'n'),
    askWhichNumber: 'slipRiddleCheck',
  },
  'swapped-digits': {
    askReading: swappedRead,
    askCm2Read: swappedRead,
    askCm2Write: ({ wrong, right }) =>
      String(wrong).length === String(right).length ? 'slipDigitsSwapped' : 'slipReadEachDigit',
    askExpanded: saying('slipExpandAddUp', 'n'),
    askWhichNumber: 'slipRiddleCheck',
  },
  'dropped-zero': { askReading: 'slipZeroLeftOut' },
  'wrong-place': {
    askExpanded: saying('slipExpandAddUp', 'n'),
    askWhichNumber: 'slipRiddleCheck',
  },
  'extra-zero': { askRecognize: noteZeros },
  'wrong-note': { askRecognize: 'slipNoteRead' },
  'wrong-exchange': { askExchange: saying('slipNoteExchange', 'small', 'big') },
  'wrong-denominator': {
    frac: 'slipFracUnderLine',
    word: (slip) => (picksPicture(slip) ? 'slipFracCountPicked' : 'slipFracWords'),
    askShaded: shaded('slipFracCountShaded'),
  },
  'not-unit': {
    word: (slip) => (picksPicture(slip) ? 'slipFracTwoParts' : 'slipFracSwapped'),
    askShaded: shaded('slipFracSwapped'),
  },
  'unequal-parts': {
    word: 'slipFracPartsDiffer',
    askShaded: 'slipFracSameSize',
  },
};
