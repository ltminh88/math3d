// Test-only (imported by *.test.ts): independent answers for the Math plan Phase 7
// number forms — neighbours runs, stated-step sequences, the number line, compare
// with a sum, the missing digit that makes a comparison true, digit cards and the
// digit riddle. Every answer is recomputed from the story params and scene data.
import { expect } from 'vitest';
import type { PracticeItem } from '../practice/practice-scene';
import { evalExpr } from '../reasoning/reasoning-test-oracles';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { NumberScene } from './numbers-scene-types';
import { digitAtPlace, stepSign, stepValues } from './numbers-test-oracles';

const p = (i: PracticeItem, k: string) => Number(i.story.params?.[k]);
const s = (i: PracticeItem, k: string) => String(i.story.params?.[k]);
const stepAt = (i: PracticeItem, idx: number): ReasoningStep => {
  const step = i.steps[idx];
  if (!step) throw new Error(`missing step ${idx}`);
  return step;
};

/** Every arrangement of the digit cards as a number, no leading zero. */
export function cardNumbers(digits: readonly number[]): number[] {
  if (digits.length === 0) return [0];
  const out: number[] = [];
  const walk = (rest: readonly number[], acc: number[]) => {
    if (rest.length === 0) {
      if (acc[0] !== 0) out.push(Number(acc.join('')));
      return;
    }
    for (const [k, d] of rest.entries())
      walk([...rest.slice(0, k), ...rest.slice(k + 1)], [...acc, d]);
  };
  walk(digits, []);
  return out;
}

/** A sequence text ("3000, 4000, ?, 6000") → its terms, `undefined` at each gap. */
export const sequenceTerms = (seq: string): (number | undefined)[] =>
  seq.split(', ').map((t) => (t.startsWith('?') ? undefined : Number(t)));

/** Whether `a <sign> b` holds. */
const holds = (a: number, sign: string, b: number): boolean =>
  sign === '>' ? a > b : sign === '<' ? a < b : a === b;

export const FORM_ORACLE: Record<string, (i: PracticeItem) => void> = {
  consecutiveFromFirst: (i) => expect(stepValues(i)).toEqual([p(i, 'a') + 1, p(i, 'a') + 2]),
  consecutiveToLast: (i) => expect(stepValues(i)).toEqual([p(i, 'c') - 2, p(i, 'c') - 1]),
  sequenceStepUp: (i) => checkSequence(i, 1),
  sequenceStepDown: (i) => checkSequence(i, -1),
  numberLineRead: (i) => {
    const scene = i.scene as NumberScene | undefined;
    if (scene?.kind !== 'number-line') throw new Error('numberLineRead needs a number line');
    const gap = (scene.marks[1] as number) - (scene.marks[0] as number);
    expect(gap).toBeGreaterThan(0);
    for (const [k, m] of scene.marks.entries())
      expect(m).toBe((scene.marks[0] as number) + k * gap);
    // Two labelled marks at least, so the child can read the gap.
    expect(scene.marks.length - scene.missing.length).toBeGreaterThanOrEqual(2);
    expect(stepValues(i)).toEqual(scene.missing.map((k) => scene.marks[k]));
  },
  compareSum: (i) => {
    const v = evalExpr(s(i, 'expr'));
    const b = p(i, 'b');
    expect(stepSign(stepAt(i, 0))).toBe(v > b ? '>' : v < b ? '<' : '=');
  },
  missingDigitCompare: (i) => {
    const a = s(i, 'a').replace(/\u202F/g, '');
    const sign = s(i, 'sign');
    const b = p(i, 'b');
    expect(a.split('?')).toHaveLength(2);
    const step = stepAt(i, 0);
    if (step.kind !== 'multi') throw new Error('missingDigitCompare needs a multi step');
    let right = 0;
    for (const o of step.options) {
      const d = Number(o.label.params?.n);
      const filled = a.replace('?', String(d));
      expect(filled.startsWith('0'), `no leading zero: ${filled}`).toBe(false);
      const works = holds(Number(filled), sign, b);
      expect(o.correct, `${a} ${sign} ${b} with ${d}`).toBe(works);
      if (works) right++;
    }
    expect(right).toBeGreaterThanOrEqual(1);
    expect(right).toBeLessThan(step.options.length);
  },
  digitCards: (i) => {
    const digits = s(i, 'digits').split(', ').map(Number);
    expect(digits).toHaveLength(4);
    const all = cardNumbers(digits);
    const [largest, smallest] = stepValues(i) as [number, number];
    expect(largest).toBe(Math.max(...all));
    expect(smallest).toBe(Math.min(...all));
    expect(String(smallest)).toHaveLength(4);
  },
  digitRiddle: (i) => {
    const want = stepValues(i)[0] as number;
    expect(String(want)).toHaveLength(5);
    const place1 = s(i, 'p1').replace(/^i:/, '');
    const place2 = s(i, 'p2').replace(/^i:/, '');
    expect(place1).not.toBe(place2);
    for (const place of ['tenThousands', 'thousands', 'hundreds', 'tens', 'ones']) {
      const d = place === place1 ? p(i, 'd1') : place === place2 ? p(i, 'd2') : p(i, 'k');
      expect(digitAtPlace(want, place), `${place} of ${want}`).toBe(d);
    }
  },
  // M6: the reverse expansion — the number step answers the number the sum makes.
  expandReverse: (i) => {
    expect(stepValues(i)).toEqual([evalExpr(s(i, 'sum'))]);
  },
};

/** Known terms follow the stated step; each answer is the term at its gap. */
function checkSequence(i: PracticeItem, dir: 1 | -1): void {
  const step = p(i, 'step');
  expect([1, 10, 100, 1000]).toContain(step);
  const terms = sequenceTerms(s(i, 'seq'));
  const known = terms.findIndex((t) => t !== undefined);
  const first = (terms[known] as number) - known * dir * step;
  const want = terms.map((_, k) => first + k * dir * step);
  terms.forEach((t, k) => {
    if (t !== undefined) expect(t, `term ${k}`).toBe(want[k]);
  });
  const gaps = want.filter((_, k) => terms[k] === undefined);
  expect(gaps.length).toBeGreaterThanOrEqual(1);
  expect(stepValues(i)).toEqual(gaps);
}
