// Test-only oracles (merged into the Phase 9 form oracles the mul/div sweeps use) for
// the M8 second shapes. Each answer is recomputed from the numbers on screen, by
// repeated subtraction for the divisions (never the generator's / or %).
import { expect } from 'vitest';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { oracleDivBySubtraction } from './arithmetic-test-oracles';

const p = (i: PracticeItem, k: string): number => Number(i.story.params?.[k]);

function rightLabel(step: ReasoningStep | undefined) {
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  const right = step.options.filter((o) => o.correct);
  expect(right.length).toBe(1);
  return right[0]?.label.params ?? {};
}

function checkFindDividend(i: PracticeItem): void {
  expect(rightLabel(i.steps[0]).n).toBe(p(i, 'a') * p(i, 'b'));
}

function checkDigitsFirst(i: PracticeItem): void {
  const { q, r } = oracleDivBySubtraction(p(i, 'a'), p(i, 'b'));
  expect(r).toBe(0);
  expect(rightLabel(i.steps[0]).n).toBe(String(q).length);
  expect(i.steps[1]).toMatchObject({ kind: 'number', answer: q });
}

function checkRemPick(i: PracticeItem): void {
  const { q, r } = oracleDivBySubtraction(p(i, 'a'), p(i, 'b'));
  expect(rightLabel(i.steps[0])).toEqual({ q, r });
}

function checkReduceTimesOp(i: PracticeItem): void {
  const [a, b] = [p(i, 'a'), p(i, 'b')];
  const { q, r } = oracleDivBySubtraction(a, b);
  expect(r).toBe(0);
  expect(rightLabel(i.steps[0]).text).toBe(`${a} : ${b}`);
  expect(i.steps[1]).toMatchObject({ kind: 'number', answer: q });
}

export const M8_CHECK_FORM_ORACLES: Readonly<Record<string, (i: PracticeItem) => void>> = {
  checkFindDividend,
  divDigitsFirst: checkDigitsFirst,
  divRemPick: checkRemPick,
  reduceTimesOp: checkReduceTimesOp,
};
