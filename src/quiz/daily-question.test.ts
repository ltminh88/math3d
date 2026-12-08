// Daily questions (phase 11): one 3-choice question per learned × / : fact.
// Multiplication reuses the quiz dialog's builder; division mirrors it (a : b with
// a = dividend, b = divisor). Skill keys use the step kit, not this.
// R188: each fact shows in several forms — the asked value depends on the form.
import { describe, expect, it } from 'vitest';
import type { FactStat } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import { mulberry32 } from '../learning/seeded-rng';
import { buildDailyQuestion } from './daily-question';
import type { Question } from './question-types';
import { expectedTableAnswer } from './table-question-forms';

const stat = (box: number, attempts = 2): FactStat => ({
  ...newFactStat(),
  attempts,
  correct: attempts,
  box,
});

function expectValidTableQuestion(q: Question): void {
  expect(q.form).toBeDefined();
  expect(q.options).toHaveLength(3);
  expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
  expect(q.options.map((o) => o.value)).toContain(q.answer);
  expect(q.answer).toBe(expectedTableAnswer(q));
  for (const o of q.options) expect(o.value).toBeGreaterThanOrEqual(1);
}

describe('buildDailyQuestion', () => {
  it('builds a 3-choice multiplication question with the answer among the options', () => {
    const q = buildDailyQuestion('mul:3x4', stat(2), mulberry32(1));
    expect(q.factKey).toBe('mul:3x4');
    expect(q.c).toBe(12);
    expectValidTableQuestion(q);
    for (const o of q.options) expect(o.value).toBeLessThanOrEqual(100);
  });

  it('builds a division question: a = dividend, b = divisor, c = dividend', () => {
    const q = buildDailyQuestion('div:12/3', stat(2), mulberry32(2));
    expect(q.factKey).toBe('div:12/3');
    expect(q.a).toBe(12);
    expect(q.b).toBe(3);
    expect(q.c).toBe(12);
    expectValidTableQuestion(q);
  });

  it('is deterministic for a seeded rng', () => {
    const a = buildDailyQuestion('div:20/4', stat(1), mulberry32(9));
    const b = buildDailyQuestion('div:20/4', stat(1), mulberry32(9));
    expect(a).toEqual(b);
    // Box 1 only shows the easy forms.
    expect(['direct', 'div-link']).toContain(a.form);
  });

  it('marks a box-1 fact as a review', () => {
    expect(buildDailyQuestion('mul:3x4', stat(1), mulberry32(1)).review).toBe(true);
    expect(buildDailyQuestion('mul:3x4', stat(3), mulberry32(1)).review).toBe(false);
  });

  it('refuses skill keys (they use the step kit)', () => {
    expect(() => buildDailyQuestion('sk:wp-times-then-add', stat(2), mulberry32(1))).toThrow();
  });

  it('shows every form of a fact across seeds, each with a valid answer', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) {
      const q = buildDailyQuestion('mul:3x4', stat(3), mulberry32(seed));
      seen.add(q.form ?? '');
      expectValidTableQuestion(q);
    }
    // Box 3, count 4: all eight form values appear.
    expect(seen).toEqual(
      new Set([
        'direct',
        'find-factor-a',
        'find-factor-b',
        'div-link',
        'groups',
        'count-on',
        'which-fact',
        'compare-sign',
      ]),
    );
    const divSeen = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) {
      const q = buildDailyQuestion('div:12/3', stat(3), mulberry32(seed));
      divSeen.add(q.form ?? '');
      expectValidTableQuestion(q);
    }
    // Div facts have no count-on form.
    expect(divSeen).toEqual(
      new Set([
        'direct',
        'find-factor-a',
        'find-factor-b',
        'div-link',
        'groups',
        'which-fact',
        'compare-sign',
      ]),
    );
  });
});
