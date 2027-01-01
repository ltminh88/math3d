// Slips with lengths, weights, millilitres and temperature.
import { each, type Slip, type SlipTable, saying } from './wrong-answer-slip-types';

/** What stands on a button, in grams, millilitres or degrees: a kilogram and a litre hold 1,000. */
const amount = ({ key, params }: Slip['wrongLabel']) =>
  Number(params?.n) * (key === 'q_kg' || key === 'q_l' ? 1000 : 1);

function estimate({ story, wrongLabel, rightLabel }: Slip) {
  const tooLittle = amount(wrongLabel) < amount(rightLabel);
  if (story === 'estimateTemp') return tooLittle ? 'slipFarTooCold' : 'slipFarTooHot';
  return tooLittle ? 'slipFarTooLittle' : 'slipFarTooMuch';
}

const SHORTEST_FIRST = ['mm', 'cm', 'dm', 'm'];

/** The child picks the unit for "about 12": 12 with the wrong unit is a length of its own. */
function wrongLengthUnit({ params, wrongLabel, rightLabel }: Slip) {
  const unit = String(wrongLabel.params?.unit);
  const [chosen, real] = [unit, String(rightLabel.params?.unit)].map((u) =>
    SHORTEST_FIRST.indexOf(u),
  ) as [number, number];
  if (params.n === undefined || chosen < 0 || real < 0) return null;
  const key = chosen > real ? 'slipUnitTooLong' : 'slipUnitTooShort';
  return { key, params: { n: params.n, unit } } as const;
}

export const MEASURE_SLIPS: SlipTable = {
  'count-marks': { askWaterMl: 'slipMarksCounted' },
  'count-weights': { askEachG: 'slipWeightsCounted' },
  'read-end-not-length': { askLenChoose: 'slipNotFromZero' },
  'minus-instead-of-divide': { askEachG: saying('slipEachMinus', 'count') },
  'wrong-unit': { lenPickUnit: wrongLengthUnit },
  'wrong-step': {
    askLonger: 'slipUnitsFirst',
    askLenChoose: 'slipBothEnds',
    askEstimate: estimate,
    askHeavier: 'slipHeavierMoreGrams',
    askGramTotal: 'slipGramsSubtracted',
    askGramLeft: 'slipSweetsTakenOut',
    askWaterMl: saying('slipMarkNotTen', 'capacity', 'marks'),
    askLeftMl: 'slipMlTakenOut',
    askMlDiff: 'slipJugsAdded',
    askMlMissing: 'slipAlreadyIn',
    askColdest: 'slipColdestIsSmallest',
    ...each(['askHottest', 'askHottestDay'], 'slipHottestIsBiggest'),
    askDrop: 'slipTempsAdded',
    askBiggerDrop: 'slipDropOfEachPlace',
    askBiggerDropDay: 'slipDropOfEachDay',
  },
  'one-step-only': {
    askEachG: saying('slipAllTogether', 'count'),
    askGramTotal: 'slipOneThing',
    askGramLeft: 'slipSweetsBefore',
    askWaterMl: 'slipOneMark',
    askLeftMl: saying('slipMlTakenOnce', 'cups'),
    askMlDiff: 'slipOneJug',
    askMlMissing: 'slipAlreadyIn',
    askDiffMm: 'slipOnlyChangedUnit',
    askDrop: 'slipOneThermometer',
  },
};
