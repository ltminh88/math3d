// Test-only oracles (imported by the mul/div *.test.ts sweeps) for the Math plan Phase 9
// forms of existing skills: the missing digit in × and :. Each answer is recomputed from
// the numbers on screen. The M8 second shapes ride along (mul-div-check-form-oracles.ts).
import { expect } from 'vitest';
import type { PracticeItem } from '../practice/practice-scene';
import { M8_CHECK_FORM_ORACLES } from './mul-div-check-form-oracles';

const p = (i: PracticeItem, k: string): number => Number(i.story.params?.[k]);
const numbers = (i: PracticeItem): number[] =>
  i.steps.map((s) => (s.kind === 'number' ? s.answer : Number.NaN));

/** The ?s filled with the step answers, in order, give a true equation with the item's a, b. */
function checkMissingDigits(i: PracticeItem): void {
  const answers = numbers(i);
  let k = 0;
  const filled = String(i.story.params?.equation).replace(/\?/g, () => String(answers[k++]));
  expect(k).toBe(answers.length);
  const m = /^(\d+) ([×:]) (\d) = (\d+)$/.exec(filled);
  if (!m) throw new Error(`bad equation ${filled}`);
  const [left, b, right] = [Number(m[1]), Number(m[3]), Number(m[4])];
  expect(left).toBe(p(i, 'a'));
  expect(b).toBe(p(i, 'b'));
  expect(m[2] === '×' ? left * b : right * b).toBe(m[2] === '×' ? right : left);
}

export const PHASE9_FORM_ORACLES: Readonly<Record<string, (i: PracticeItem) => void>> = {
  missingDigitEq: checkMissingDigits,
  missingDigitsEq: checkMissingDigits,
  ...M8_CHECK_FORM_ORACLES,
};
