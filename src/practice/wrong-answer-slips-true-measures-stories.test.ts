// What a remark says about a wrong button has to be so: each claim is worked out again here from
// the numbers and the picture of the question. This file: measures, and calculations for stories.
import { expect, it } from 'vitest';
import type { GeoScene } from '../geometry/geo-scene-types';
import { type Language, setLanguage } from '../i18n/i18n';
import { evalExpr } from '../reasoning/reasoning-test-oracles';
import type { PromptRef } from '../reasoning/reasoning-types';
import { wordsForSkill } from './words-for-skill';
import {
  calculation,
  n,
  rightNumber,
  type SlipCase,
  type Truth,
  untrue,
  wrongNumber,
} from './wrong-answer-slip-test-cases';

const scene = <K extends GeoScene['kind']>(c: SlipCase, kind: K) => {
  const drawn = c.scene as GeoScene;
  if (drawn?.kind !== kind) throw new Error(`${c.at} has no picture of the kind ${kind}`);
  return drawn as Extract<GeoScene, { kind: K }>;
};
const sum = (numbers: readonly number[]) => numbers.reduce((total, each) => total + each, 0);

const jug = (c: SlipCase) => scene(c, 'jug');
const perMark = (c: SlipCase) => jug(c).capacity / jug(c).marks;
const weights = (c: SlipCase) => scene(c, 'balance').weights;
const inMm = (label: PromptRef) => Number(label.params?.n) * (label.key === 'q_cm' ? 10 : 1);
const amount = (label: PromptRef) =>
  Number(label.params?.n) * (['q_kg', 'q_l'].includes(label.key) ? 1000 : 1);
const MM_IN = { mm: 1, cm: 10, dm: 100, m: 1000 } as const;
const unit = (label: PromptRef) => MM_IN[label.params?.unit as keyof typeof MM_IN];
const readings = (c: SlipCase) => scene(c, 'thermometers').readings;
const chosenReading = (c: SlipCase) =>
  readings(c).find(({ label }) => label === c.wrong.params?.l)?.value as number;
const drops = (c: SlipCase) => [n(c, 'a') - n(c, 'b'), n(c, 'c') - n(c, 'd')] as const;

const MEASURES: Readonly<Record<string, Truth>> = {
  slipMarksCounted: (c) => wrongNumber(c) === jug(c).level,
  slipWeightsCounted: (c) => wrongNumber(c) === weights(c).length,
  slipNotFromZero: (c) => scene(c, 'ruler').fromMm > 0 && inMm(c.wrong) === scene(c, 'ruler').toMm,
  slipBothEnds: (c) => inMm(c.right) === scene(c, 'ruler').toMm - scene(c, 'ruler').fromMm,
  slipFarTooLittle: (c) => amount(c.wrong) * 5 <= amount(c.right),
  slipFarTooMuch: (c) => amount(c.wrong) >= amount(c.right) * 5,
  slipFarTooCold: (c) => wrongNumber(c) <= rightNumber(c) - 15,
  slipFarTooHot: (c) => wrongNumber(c) >= rightNumber(c) + 15,
  slipUnitTooLong: (c) => unit(c.wrong) > unit(c.right) && c.remark?.params?.n === c.told.n,
  slipUnitTooShort: (c) => unit(c.wrong) < unit(c.right) && c.remark?.params?.n === c.told.n,
  slipHeavierMoreGrams: (c) =>
    c.wrong.params?.item === (n(c, 'a') < n(c, 'b') ? c.told.x : c.told.y),
  slipGramsSubtracted: (c) => wrongNumber(c) === Math.abs(n(c, 'a') - n(c, 'b')),
  slipOneThing: (c) => [c.told.a, c.told.b].includes(wrongNumber(c)),
  slipSweetsTakenOut: (c) => wrongNumber(c) === n(c, 'c'),
  slipSweetsBefore: (c) => wrongNumber(c) === n(c, 'a') + n(c, 'b'),
  slipAllTogether: (c) =>
    wrongNumber(c) === sum(weights(c)) && wrongNumber(c) === rightNumber(c) * n(c, 'count'),
  slipEachMinus: (c) => wrongNumber(c) === sum(weights(c)) - n(c, 'count'),
  slipMarkNotTen: (c) => perMark(c) !== 10 && wrongNumber(c) === jug(c).level * 10,
  slipOneMark: (c) => wrongNumber(c) === perMark(c) && jug(c).level > 1,
  slipMlTakenOut: (c) => wrongNumber(c) === n(c, 'cups') * n(c, 'per'),
  slipMlTakenOnce: (c) => wrongNumber(c) === n(c, 'total') - n(c, 'per') && n(c, 'cups') > 1,
  slipJugsAdded: (c) => wrongNumber(c) === n(c, 'a') + n(c, 'b'),
  slipOneJug: (c) => [c.told.a, c.told.b].includes(wrongNumber(c)),
  slipAlreadyIn: (c) =>
    [n(c, 'a'), n(c, 'b'), n(c, 'a') + n(c, 'b')].includes(wrongNumber(c)) &&
    rightNumber(c) === 100 - n(c, 'a') - n(c, 'b'),
  slipOnlyChangedUnit: (c) => wrongNumber(c) === n(c, 'a') * 10,
  slipColdestIsSmallest: (c) =>
    chosenReading(c) > Math.min(...readings(c).map(({ value }) => value)),
  slipHottestIsBiggest: (c) =>
    chosenReading(c) < Math.max(...readings(c).map(({ value }) => value)),
  slipTempsAdded: (c) => wrongNumber(c) === n(c, 'noon') + n(c, 'night'),
  slipOneThermometer: (c) => [c.told.noon, c.told.night].includes(wrongNumber(c)),
  slipDropOfEachPlace: (c) =>
    c.wrong.params?.l === (drops(c)[0] < drops(c)[1] ? c.told.x : c.told.y),
  slipDropOfEachDay: (c) => drops(c)[0] !== drops(c)[1],
};

const wrongWay = (c: SlipCase) => calculation(c.wrong);
const rightWay = (c: SlipCase) => calculation(c.right);
const withoutBrackets = (text: string) => text.replace(/[()]/g, '');
const tells = (c: SlipCase, vi: RegExp, en: RegExp) =>
  (
    [
      ['vi', vi],
      ['en', en],
    ] as [Language, RegExp][]
  ).every(([lang, words]) => {
    setLanguage(lang);
    const say = wordsForSkill(c.skillId);
    const text = `${say(c.story)} ${say(c.prompt)}`;
    setLanguage('vi');
    return words.test(text);
  });
const fewer = (c: SlipCase) => c.story.key.startsWith('wpLess');
const addsBoxes = (c: SlipCase) => !wrongWay(c).includes('×') && wrongWay(c).includes('+');
const sharesLater = (c: SlipCase) =>
  rightWay(c).startsWith(`${c.told.total} : ${c.told.boxes}`) &&
  !wrongWay(c).startsWith(`${c.told.total} : ${c.told.boxes}`);

const STORIES: Readonly<Record<string, Truth>> = {
  slipPartOfTheStory: (c) =>
    rightWay(c).includes(wrongWay(c)) && rightWay(c).length > wrongWay(c).length,
  slipMoreOrFewer: (c) =>
    rightWay(c).includes('−') === fewer(c) &&
    wrongWay(c).includes('−') !== fewer(c) &&
    tells(c, fewer(c) ? /ít hơn/ : /nhiều hơn/, fewer(c) ? /fewer/ : /more/),
  slipTellTheStory: (c) => evalExpr(wrongWay(c)) !== evalExpr(rightWay(c)),
  slipTimesIsNotMore: (c) =>
    wrongWay(c).includes(`+ ${c.told.n}`) &&
    rightWay(c).includes(`× ${c.told.n}`) &&
    tells(c, new RegExp(`gấp ${c.told.n} lần`), new RegExp(`${c.told.n} times as many`)),
  slipBoxesPlusThings: (c) => addsBoxes(c) && tells(c, /hộp/, /box/),
  slipCratesPlusThings: (c) => addsBoxes(c) && tells(c, /thùng/, /crate/),
  slipBagsPlusThings: (c) => addsBoxes(c) && tells(c, /túi/, /bag/),
  slipSharingIsNotLess: (c) =>
    wrongWay(c).endsWith(`− ${c.told.n}`) && tells(c, /chia đều/, /shared? .*equal/),
  slipDividedIsNotFewer: (c) =>
    wrongWay(c).includes(`− ${c.told.n}`) &&
    tells(c, new RegExp(`giảm đi ${c.told.n} lần`), new RegExp(`divided by ${c.told.n}`)),
  slipTimesSmaller: (c) =>
    wrongWay(c) === `${c.told.a} − ${c.told.b}` &&
    tells(c, new RegExp(`đi ${c.told.b} lần`), new RegExp(`${c.told.b} times smaller`)),
  slipSmallerNotBigger: (c) => evalExpr(wrongWay(c)) > n(c, 'a'),
  slipAskedTimes: (c) => wrongNumber(c) === n(c, 'big') - n(c, 'small'),
  slipAskedMore: (c) => wrongNumber(c) === n(c, 'big') / n(c, 'small'),
  slipBracketsNeeded: (c) =>
    wrongWay(c) === withoutBrackets(rightWay(c)) &&
    /[×:]/.test(wrongWay(c)) &&
    evalExpr(wrongWay(c)) !== evalExpr(rightWay(c)),
  slipBracketsGiven: (c) =>
    wrongWay(c) === withoutBrackets(rightWay(c)) && /− \d+ \+ \d+$/.test(wrongWay(c)),
  slipBracketsFirst: (c) =>
    String(c.told.text).includes('(') &&
    wrongNumber(c) === evalExpr(withoutBrackets(String(c.told.text))),
  slipFewerNotMore: (c) =>
    wrongWay(c).startsWith(`${c.told.a} × ${c.told.n}`) &&
    rightWay(c).startsWith(`${c.told.a} : ${c.told.n}`),
  slipOneBoxFirst: (c) => sharesLater(c) && tells(c, /hộp/, /box/),
  slipOneCrateFirst: (c) => sharesLater(c) && tells(c, /thùng/, /crate/),
  slipGivenAwayIsLess: (c) => evalExpr(wrongWay(c)) > n(c, 'a'),
  slipSharedIsLess: (c) =>
    evalExpr(wrongWay(c)) > n(c, 'a') + n(c, 'b') && tells(c, /chia đều/, /shared? .*equal/),
  slipPartIsSmaller: (c) => wrongWay(c) === '+' && n(c, 'a') < n(c, 'total'),
  slipTotalIsBigger: (c) => wrongWay(c) === '−',
  slipDividendCheck: (c) =>
    wrongNumber(c) / n(c, 'b') !== n(c, 'a') && rightNumber(c) / n(c, 'b') === n(c, 'a'),
  slipShouldShrink: (c) => wrongNumber(c) > n(c, 'a') && rightNumber(c) < n(c, 'a'),
  slipShouldGrow: (c) => wrongNumber(c) < n(c, 'a') && rightNumber(c) > n(c, 'a'),
};

it('remarks about lengths, weights, millilitres and temperature hold for their button', () => {
  expect(untrue(MEASURES)).toEqual([]);
});

it('remarks about the calculation that fits a story hold for their button', () => {
  expect(untrue(STORIES)).toEqual([]);
});
