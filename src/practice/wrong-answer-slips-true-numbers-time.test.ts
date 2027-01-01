// What a remark says about a wrong button has to be so: each claim is worked out again here from
// the numbers and the picture of the question. This file: numbers, signs, notes, fractions, time.
import { expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { digitAtPlace, wordsToNumber } from '../numbers/numbers-test-oracles';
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

const printed = (c: SlipCase, ref: PromptRef): string => {
  setLanguage('vi');
  return wordsForSkill(c.skillId)(ref);
};

const unitsIn = (text: string) =>
  new Set([...text.matchAll(/\d\s*(mm|cm|dm|kg|ml|m|g|l)(?![\p{L}])/gu)].map((m) => m[1]));

const timesOrDivide = /[×:]/;
const plusOrMinus = /[+−]/;
const mixed = (text: string) => timesOrDivide.test(text) && plusOrMinus.test(text);

const sorted = (value: number) => [...String(value)].sort().join('');
const swapped = (a: number, b: number) => a !== b && sorted(a) === sorted(b);
const read = (label: PromptRef) => wordsToNumber(String(label.params?.w).toLowerCase());
const number = (c: SlipCase) =>
  c.told.w === undefined ? n(c, 'n') : read({ key: '', params: c.told });
const chosenNumber = (c: SlipCase) =>
  c.wrong.params?.w === undefined ? wrongNumber(c) : read(c.wrong);

/** The number with one of its zeros left out. */
const withoutAZero = (value: number) =>
  [...String(value)].flatMap((digit, i, all) =>
    digit === '0' ? [Number(all.filter((_, at) => at !== i).join(''))] : [],
  );

const dong = (label: PromptRef) => Number(String(label.params?.s).replace(/\D/g, ''));
const parts = (c: SlipCase) => Number(c.prompt.key.replace('word_', ''));

type Figure = { label?: string; parts: number; shaded: readonly number[]; equal: boolean };
type FractionPicture = Figure & { figures?: readonly Figure[]; count?: number };
const picture = (c: SlipCase) => c.scene as FractionPicture;
const chosenFigure = (c: SlipCase) =>
  picture(c).figures?.find((figure) => figure.label === c.wrong.params?.l) as Figure;

const riddleHolds = (c: SlipCase, value: number) => {
  const { p1, d1, p2, d2, k } = c.told;
  const named = [String(p1), String(p2)];
  const others = ['ones', 'tens', 'hundreds', 'thousands', 'tenThousands'].filter(
    (place) => !named.some((name) => name.endsWith(`:${place}`)),
  );
  return (
    digitAtPlace(value, String(p1)) === d1 &&
    digitAtPlace(value, String(p2)) === d2 &&
    others.every((place) => digitAtPlace(value, place) === k)
  );
};

const NUMBERS: Readonly<Record<string, Truth>> = {
  slipUnitsFirst: (c) => unitsIn(printed(c, c.story)).size === 2,
  slipNotEqual: (c) => c.wrong.key === 'signEq' && n(c, 'a') !== n(c, 'b'),
  slipSignOpens: (c) => c.wrong.key === (n(c, 'a') < n(c, 'b') ? 'signGt' : 'signLt'),
  slipEachTeam: (c) => n(c, 'g1') * n(c, 'p1') > 0 && n(c, 'g2') * n(c, 'p2') > 0,
  slipTimesFirstSide: (c) =>
    [c.told.left, c.told.right].some((side) => mixed(String(side)) && !String(side).includes('(')),
  slipTimesFirst: (c) => mixed(String(c.told.text)) && !String(c.told.text).includes('('),
  slipReadEachDigit: (c) =>
    chosenNumber(c) !== number(c) &&
    !swapped(chosenNumber(c), number(c)) &&
    !withoutAZero(number(c)).includes(chosenNumber(c)),
  slipDigitsSwapped: (c) => swapped(chosenNumber(c), number(c)),
  slipZeroLeftOut: (c) => withoutAZero(number(c)).includes(chosenNumber(c)),
  slipExpandAddUp: (c) => evalExpr(calculation(c.wrong)) !== n(c, 'n'),
  slipRiddleCheck: (c) => riddleHolds(c, rightNumber(c)) && !riddleHolds(c, wrongNumber(c)),
  slipNoteZeroMore: (c) => dong(c.wrong) === dong(c.right) * 10,
  slipNoteZeroLess: (c) => dong(c.wrong) * 10 === dong(c.right),
  slipNoteRead: (c) => ![1, 10, 0.1].includes(dong(c.wrong) / dong(c.right)),
  slipNoteExchange: (c) =>
    dong({ key: '', params: { s: String(c.told.big) } }) ===
    dong({ key: '', params: { s: String(c.told.small) } }) * rightNumber(c),
  slipFracUnderLine: (c) => c.wrong.key !== `word_${n(c, 'd')}`,
  slipFracWords: (c) => c.wrong.params?.d !== parts(c) && c.wrong.params?.n === 1,
  slipFracCountPicked: (c) => chosenFigure(c).equal && chosenFigure(c).parts !== parts(c),
  slipFracCountShaded: (c) =>
    c.wrong.params?.d !== (picture(c).count ?? picture(c).parts) && picture(c).equal !== false,
  slipFracSwapped: (c) =>
    c.wrong.params?.n === c.right.params?.d && c.wrong.params?.d === c.right.params?.n,
  slipFracTwoParts: (c) => chosenFigure(c).shaded.length === 2,
  slipFracPartsDiffer: (c) => !chosenFigure(c).equal,
  slipFracSameSize: (c) => picture(c).equal === false,
};

type Clock = { h: number; m: number };
const clock = (c: SlipCase) => (c.scene as Clock).h * 60 + (c.scene as Clock).m;
const HALF_DAY = 12 * 60;
const onTheClock = (minutes: number) => ((minutes % HALF_DAY) + HALF_DAY) % HALF_DAY;
const time = (label: PromptRef) => Number(label.params?.h) * 60 + Number(label.params?.mm);
const shows = (label: PromptRef, minutes: number) =>
  onTheClock(time(label)) === onTheClock(minutes);
const hourOf = (minutes: number) => Math.floor(onTheClock(minutes) / 60);
const minuteOf = (text: unknown) => {
  const [h, m] = String(text).split(':').map(Number) as [number, number];
  return h * 60 + m;
};

const PER = { dh: 24, hm: 60, wd: 7, ym: 12 } as const;
const per = (c: SlipCase) => PER[c.story.key.split('_')[1] as keyof typeof PER];
const asksAbout = (unit: keyof typeof PER) => (c: SlipCase) =>
  per(c) === PER[unit] &&
  (c.story.key.startsWith('convToBig')
    ? rightNumber(c) === n(c, 'x') / PER[unit]
    : rightNumber(c) === n(c, 'a') * PER[unit] + (Number(c.told.b) || 0));

type Calendar = { firstWeekday: number };
const weekday = (c: SlipCase) => ((c.scene as Calendar).firstWeekday + n(c, 'd') - 1) % 7;

const TIME: Readonly<Record<string, Truth>> = {
  slipEarliestFirst: (c) => {
    const [a, b, last] = ['a', 'b', 'c'].map((at) => minuteOf(c.wrong.params?.[at])) as number[];
    return !((a as number) < (b as number) && (b as number) < (last as number));
  },
  slipOnlyFebruary: (c) => n(c, 'm') !== 2 && [28, 29].includes(wrongNumber(c)),
  slipMonthOnKnuckles: (c) => n(c, 'm') !== 2 && rightNumber(c) + wrongNumber(c) === 61,
  slipFebruaryIsShort: (c) => n(c, 'm') === 2 && wrongNumber(c) >= 30,
  slipLeapYear: (c) => n(c, 'm') === 2 && rightNumber(c) + wrongNumber(c) === 57,
  slipWeekdayColumn: (c) =>
    c.right.key === `wd_${weekday(c)}` && c.wrong.key !== c.right.key && c.told.d !== undefined,
  slipDaysInclusive: (c) => wrongNumber(c) === n(c, 'd2') - n(c, 'd1') + 1,
  slipHandsSwapped: (c) => {
    const { h, m } = c.scene as Clock;
    return shows(c.wrong, (m / 5) * 60 + (h % 12) * 5);
  },
  slipHourNotYet: (c) => shows(c.wrong, clock(c) + 60) && (c.scene as Clock).m > 0,
  slipWholeHourGone: (c) => Math.abs(wrongNumber(c) - rightNumber(c)) === 60,
  slipEndPastTwelve: (c) =>
    shows(c.wrong, clock(c) + n(c, 'n') - 60) && hourOf(clock(c)) !== hourOf(time(c.right)),
  slipStartPastTwelve: (c) =>
    shows(c.wrong, clock(c) - n(c, 'n') + 60) && hourOf(clock(c)) !== hourOf(time(c.right)),
  slipEndIsLater: (c) => shows(c.wrong, clock(c) - n(c, 'n')),
  slipStartIsEarlier: (c) => shows(c.wrong, clock(c) + n(c, 'n')),
  slipHoursInDay: asksAbout('dh'),
  slipMinutesInHour: asksAbout('hm'),
  slipDaysInWeek: asksAbout('wd'),
  slipMonthsInYear: asksAbout('ym'),
  slipSecondPartToo: (c) => wrongNumber(c) === n(c, 'a') * per(c) && n(c, 'b') > 0,
  slipSameUnitFirst: (c) => wrongNumber(c) === n(c, 'a') + n(c, 'b'),
  slipSmallerUnitTimes: (c) =>
    wrongNumber(c) === n(c, 'a') + per(c) && rightNumber(c) === n(c, 'a') * per(c),
};

it('remarks about numbers, signs, notes and fractions hold for the button they are about', () => {
  expect(untrue(NUMBERS)).toEqual([]);
});

it('remarks about clocks, the calendar and units of time hold for the button they are about', () => {
  expect(untrue(TIME)).toEqual([]);
});
