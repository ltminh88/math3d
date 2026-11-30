import { describe, expect, it } from 'vitest';
import { type Attempt, applyAttempt, newFactStat } from './leitner-box';

const base: Attempt = {
  correct: true,
  firstTry: true,
  usedHint: false,
  ms: 5000,
  sessionNo: 4,
  at: 1000,
};

describe('applyAttempt', () => {
  it('advances on a clean first-try correct under 8 s and counts additively', () => {
    const s = applyAttempt(newFactStat(), base);
    expect(s).toMatchObject({
      box: 2,
      attempts: 1,
      correct: 1,
      totalMs: 5000,
      streak: 1,
      fluent: false,
      lastSeenSession: 4,
      lastSeenAt: 1000,
    });
  });

  it('stays put when slow, hinted, or not first try', () => {
    const at2 = { ...newFactStat(), box: 2 };
    expect(applyAttempt(at2, { ...base, ms: 8000 }).box).toBe(2);
    expect(applyAttempt(at2, { ...base, usedHint: true }).box).toBe(2);
    expect(applyAttempt(at2, { ...base, firstTry: false }).box).toBe(2);
    expect(applyAttempt(at2, { ...base, usedHint: true }).streak).toBe(0);
  });

  it('drops a box on a wrong answer with a floor of 1 and keeps the last 3 errors', () => {
    let s = { ...newFactStat(), box: 3, streak: 4, fluent: true };
    s = applyAttempt(s, { ...base, correct: false, wrongAnswer: 10 });
    expect(s).toMatchObject({
      box: 2,
      streak: 0,
      fluent: false,
      attempts: 1,
      correct: 0,
      errs: [10],
    });
    for (const w of [11, 12, 13, 14])
      s = applyAttempt(s, { ...base, correct: false, wrongAnswer: w });
    expect(s.box).toBe(1);
    expect(s.errs).toEqual([12, 13, 14]);
  });

  it('caps at box 5 and sets fluent only under 3 s', () => {
    const top = { ...newFactStat(), box: 5 };
    expect(applyAttempt(top, { ...base, ms: 2999 })).toMatchObject({ box: 5, fluent: true });
    expect(applyAttempt(top, { ...base, ms: 3000 }).fluent).toBe(false);
  });

  it('does not mutate the input', () => {
    const s = newFactStat();
    applyAttempt(s, { ...base, correct: false, wrongAnswer: 9 });
    expect(s.errs).toEqual([]);
    expect(s.attempts).toBe(0);
  });

  it('keeps the last 5 bugs, oldest first, only on wrong attempts with a bug', () => {
    let s = newFactStat();
    s = applyAttempt(s, { ...base, correct: false, bug: 'forgot-carry' });
    expect(s.bugs).toEqual(['forgot-carry']);
    s = applyAttempt(s, { ...base, correct: false });
    expect(s.bugs).toEqual(['forgot-carry']);
    for (const bug of [
      'carry-not-added',
      'smaller-from-larger',
      'borrow-no-decrement',
      'zero-borrow-skip',
      'zero-minus-n-zero',
    ] as const)
      s = applyAttempt(s, { ...base, correct: false, bug });
    expect(s.bugs).toEqual([
      'carry-not-added',
      'smaller-from-larger',
      'borrow-no-decrement',
      'zero-borrow-skip',
      'zero-minus-n-zero',
    ]);
  });

  it('leaves recent alone: the recorder shifts it once per question (R79)', () => {
    const s = { ...newFactStat(), recent: 0b101 };
    expect(applyAttempt(s, { ...base, correct: true }).recent).toBe(0b101);
    expect(applyAttempt(s, { ...base, correct: false }).recent).toBe(0b101);
    // Old stats without the field stay without it.
    expect(applyAttempt(newFactStat(), { ...base, correct: true }).recent).toBeUndefined();
  });
});

describe('applyAttempt per-step thresholds (R213)', () => {
  it('keeps the old 8 s / 3 s for a 1-step item, with or without the field', () => {
    const at1 = { ...newFactStat(), box: 2 };
    expect(applyAttempt(at1, { ...base, steps: 1, ms: 7999 }).box).toBe(3);
    expect(applyAttempt(at1, { ...base, steps: 1, ms: 8000 }).box).toBe(2);
    expect(applyAttempt(at1, { ...base, ms: 7999 }).box).toBe(3);
    expect(applyAttempt(at1, { ...base, steps: 1, ms: 2999 }).fluent).toBe(true);
    expect(applyAttempt(at1, { ...base, steps: 1, ms: 3000 }).fluent).toBe(false);
  });

  it('advances a 5-step item under 40 s and not at 40 s', () => {
    const at2 = { ...newFactStat(), box: 2 };
    expect(applyAttempt(at2, { ...base, steps: 5, ms: 39999 }).box).toBe(3);
    expect(applyAttempt(at2, { ...base, steps: 5, ms: 40000 }).box).toBe(2);
  });

  it('advances a 9-step item under 72 s and not at 72 s', () => {
    const at2 = { ...newFactStat(), box: 2 };
    expect(applyAttempt(at2, { ...base, steps: 9, ms: 71999 }).box).toBe(3);
    expect(applyAttempt(at2, { ...base, steps: 9, ms: 72000 }).box).toBe(2);
  });

  it('does not advance a multi-step item when wrong or hinted, even when fast', () => {
    const at2 = { ...newFactStat(), box: 2 };
    expect(applyAttempt(at2, { ...base, steps: 5, ms: 10000, correct: false }).box).toBe(1);
    expect(applyAttempt(at2, { ...base, steps: 5, ms: 10000, usedHint: true }).box).toBe(2);
    expect(applyAttempt(at2, { ...base, steps: 5, ms: 10000, firstTry: false }).box).toBe(2);
  });

  it('scales fluent by steps: a 5-step item is fluent under 15 s', () => {
    const top = { ...newFactStat(), box: 5 };
    expect(applyAttempt(top, { ...base, steps: 5, ms: 14999 }).fluent).toBe(true);
    expect(applyAttempt(top, { ...base, steps: 5, ms: 15000 }).fluent).toBe(false);
  });
});
