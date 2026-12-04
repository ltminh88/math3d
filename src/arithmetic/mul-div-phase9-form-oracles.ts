// Test-only oracles (imported by the mul/div *.test.ts sweeps) for the Math plan Phase 9
// forms of existing skills: the missing digit in × and :, giảm in one step and the
// bớt–giảm contrast. Each answer is recomputed from the numbers on screen.
import { expect } from 'vitest';
import type { PracticeItem } from '../practice/practice-scene';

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

function checkContrast(i: PracticeItem): void {
  const [a, n] = [p(i, 'a'), p(i, 'n')];
  const want: Record<string, number> = {
    askThemN: a + n,
    askGapN: a * n,
    askBotN: a - n,
    askGiamN: a / n,
  };
  for (const step of i.steps) {
    if (step.kind !== 'choice') throw new Error('contrast steps are choices');
    const correct = step.options.filter((o) => o.correct).map((o) => o.label.params?.n);
    expect(correct).toEqual([want[step.prompt.key]]);
  }
}

export const PHASE9_FORM_ORACLES: Readonly<Record<string, (i: PracticeItem) => void>> = {
  missingDigitEq: checkMissingDigits,
  missingDigitsEq: checkMissingDigits,
  giamBare: (i) => expect(numbers(i)).toEqual([p(i, 'a') / p(i, 'n')]),
  giamStory: (i) => expect(numbers(i)).toEqual([p(i, 'a') / p(i, 'n')]),
  contrastStart: checkContrast,
};
