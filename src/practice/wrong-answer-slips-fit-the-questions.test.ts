// The slip tables and the questions fit each other: every entry is reached by some question, a
// slip without a remark is one of the few listed here, and a remark never prints the answer.
import { expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import type { PromptRef } from '../reasoning/reasoning-types';
import { wordsForSkill } from './words-for-skill';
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
 * is judged with the second one still open: there the generic sentence is the honest one. */
const NOTHING_TO_SAY = new Set(['sign-mismatch askSignFirst', 'left-to-right askSignFirst']);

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
const numbersIn = (text: string): readonly string[] =>
  text.replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? [];

it.each<Language>(['vi', 'en'])('remarks are short, filled in and keep the answer (%s)', (lang) => {
  setLanguage(lang);
  const faults = new Set<string>();
  for (const c of slipCases()) {
    if (!c.remark?.key.startsWith('slip')) continue;
    const said = twa(c.remark.key as WrongAnswerKey, c.remark.params);
    const print = (ref: PromptRef) => wordsForSkill(c.skillId)(ref);
    if (said.includes('{')) faults.add(`${c.remark.key} has a gap: ${said}`);
    if (said.length > 96) faults.add(`${c.remark.key} has ${said.length} characters`);
    const answer = String(c.right.params?.n ?? '');
    const visible = numbersIn(`${print(c.story)} ${print(c.prompt)}`);
    const told = numbersIn(said).includes(answer) && !visible.includes(answer);
    if (answer && told && !RULES_WITH_A_NUMBER.has(c.remark.key))
      faults.add(`${c.remark.key} ${c.at} prints ${answer}: ${said}`);
  }
  setLanguage('vi');
  expect([...faults].slice(0, 40)).toEqual([]);
});
