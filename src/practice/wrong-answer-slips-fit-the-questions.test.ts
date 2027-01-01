// The slip tables and the questions fit each other: every entry is reached by some question, a
// slip without a remark is one of the few listed here, and a remark never prints the answer.
import { expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import type { PromptRef } from '../reasoning/reasoning-types';
import { wordsForSkill } from './words-for-skill';
import { WRONG_ANSWER_PARTS_EN, WRONG_ANSWER_PARTS_VI } from './wrong-answer-part-strings';
import { type SlipCase, slipCases } from './wrong-answer-slip-test-cases';
import { MEASURE_SLIPS } from './wrong-answer-slips-measures';
import { NUMBER_SLIPS } from './wrong-answer-slips-numbers';
import { PERIMETER_AREA_SLIPS } from './wrong-answer-slips-perimeter-area';
import { SHAPE_SLIPS } from './wrong-answer-slips-shapes';
import { STORY_SLIPS } from './wrong-answer-slips-stories';
import { TIME_SLIPS } from './wrong-answer-slips-time';
import { twa, type WrongAnswerKey } from './wrong-answer-strings';

const TABLES = [
  NUMBER_SLIPS,
  TIME_SLIPS,
  SHAPE_SLIPS,
  PERIMETER_AREA_SLIPS,
  MEASURE_SLIPS,
  STORY_SLIPS,
];
const slipAndForm = (c: SlipCase) => `${c.kind} ${c.form}`;
const fromATable = (c: SlipCase) =>
  c.remark?.key.startsWith('slip') || c.remark?.key === 'bugCompareEstimate';

/** A number close to the right one tells nothing about how it came about. The first sign of two
 * is judged with the second one still open, and a second sign that works out from left to right
 * only is a near miss like any other: the generic sentence is the honest one there. */
const NOTHING_TO_SAY = new Set([
  'sign-mismatch askSignFirst',
  'left-to-right askSignFirst',
  'left-to-right askSignSecond',
]);

it('no entry of a table is out of reach', () => {
  const reached = new Set(slipCases().filter(fromATable).map(slipAndForm));
  const entries = TABLES.flatMap((table) =>
    Object.entries(table).flatMap(([kind, forms]) =>
      Object.keys(forms).map((form) => `${kind} ${form}`),
    ),
  );
  expect(entries.filter((entry) => !reached.has(entry))).toEqual([]);
  expect(new Set(entries).size).toBe(entries.length);
});

it('every slip a button gives away gets a remark of its own, but for the few listed', () => {
  const silent = slipCases().filter((c) => !c.remark && c.kind !== 'near-miss');
  expect(new Set(silent.map(slipAndForm))).toEqual(NOTHING_TO_SAY);
});

/** The knuckles show which months have 31 days, and a square has 4 sides: that is the rule, not
 * the answer, though now and then the answer is the same number. */
const RULES_WITH_A_NUMBER = new Set([
  'slipMonthOnKnuckles',
  'slipWidthByFour',
  'slipWireHalved',
  'slipWireMinusFour',
]);
/** The numbers in a printed text; the game parts the thousands by a thin space or a comma. */
const numbersIn = (text: string): readonly string[] =>
  text.replace(/(\d)[\s,](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? [];

/** Only the words, each with a space on both sides: "AB" is not heard in "ABC". */
const wordsOf = (text: string) =>
  ` ${
    text
      .toLowerCase()
      .match(/\p{L}+/gu)
      ?.join(' ') ?? ''
  } `;

/** What stands on the right button must not be heard in the remark, neither its words nor all of
 * its numbers, unless the question itself shows them. */
function givesAway(said: string, answer: string, shown: string): boolean {
  const numbers = numbersIn(answer);
  const inside = (text: string) =>
    numbers.length > 0
      ? numbers.every((number) => numbersIn(text).includes(number))
      : wordsOf(answer).trim() !== '' && wordsOf(text).includes(wordsOf(answer));
  return inside(said) && !inside(shown);
}

it('an answer is heard however it is printed, and only whole words count', () => {
  expect(givesAway('Phải là 1\u202f250 cm² nhé.', '1\u202f250 cm²', 'Dài 50 cm, rộng 25 cm.')).toBe(
    true,
  );
  expect(givesAway('Phải là 7 giờ 15 phút.', '7 giờ 15 phút', 'Bé dậy lúc 7 giờ.')).toBe(true);
  expect(givesAway('Cả bình 1\u202f250 ml.', '1\u202f250 ml', 'Bình có 1\u202f250 ml.')).toBe(
    false,
  );
  expect(givesAway('Đoạn AB là bán kính.', 'AB', 'Đoạn nào là đường kính?')).toBe(true);
  expect(givesAway('Góc ABC chưa vuông.', 'AB', 'Đoạn nào là đường kính?')).toBe(false);
});

it.each<Language>(['vi', 'en'])('remarks are short, filled in and keep the answer (%s)', (lang) => {
  setLanguage(lang);
  const faults = new Set<string>();
  for (const c of slipCases()) {
    if (!c.remark?.key.startsWith('slip')) continue;
    const said = twa(c.remark.key as WrongAnswerKey, c.remark.params);
    const print = (ref: PromptRef) => wordsForSkill(c.skillId)(ref);
    if (said.includes('{')) faults.add(`${c.remark.key} has a gap: ${said}`);
    if (said.length > 96) faults.add(`${c.remark.key} has ${said.length} characters`);
    const answer = print(c.right);
    const told = givesAway(said, answer, `${print(c.story)} ${print(c.prompt)}`);
    if (told && !RULES_WITH_A_NUMBER.has(c.remark.key))
      faults.add(`${c.remark.key} ${c.at} prints ${answer}: ${said}`);
  }
  setLanguage('vi');
  expect([...faults].slice(0, 40)).toEqual([]);
});

it('a remark has the same gaps for numbers in both languages', () => {
  const gaps = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort().join(' ');
  const keys = Object.keys(WRONG_ANSWER_PARTS_VI) as (keyof typeof WRONG_ANSWER_PARTS_VI)[];
  expect(keys.length).toBeGreaterThan(170);
  expect(
    keys.filter((key) => gaps(WRONG_ANSWER_PARTS_VI[key]) !== gaps(WRONG_ANSWER_PARTS_EN[key])),
  ).toEqual([]);
});
