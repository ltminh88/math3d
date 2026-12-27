// The time an answer may take when its question has things to count: both marks of the box grow by
// it, after they grew with the steps. Without it every result is the one it always was.
import { describe, expect, it } from 'vitest';
import { type Attempt, applyAttempt, LEITNER, newFactStat } from './leitner-box';

const base: Attempt = {
  correct: true,
  firstTry: true,
  usedHint: false,
  ms: 5000,
  sessionNo: 4,
  at: 1000,
};
const atBox2 = { ...newFactStat(), box: 2 };
const NINE_THINGS = 13_500;

describe('an attempt with time to count', () => {
  it('moves the box up within 8 s and the counting time together', () => {
    const boxAfter = (ms: number) =>
      applyAttempt(atBox2, { ...base, ms, countingMs: NINE_THINGS }).box;
    expect(boxAfter(20_000)).toBe(3);
    expect(boxAfter(21_499)).toBe(3);
    expect(boxAfter(21_500)).toBe(2);
  });

  it('is fluent within 3 s and the counting time together', () => {
    const fluentAfter = (ms: number) =>
      applyAttempt(atBox2, { ...base, ms, countingMs: NINE_THINGS }).fluent;
    expect(fluentAfter(16_499)).toBe(true);
    expect(fluentAfter(16_500)).toBe(false);
  });

  it('adds the counting time once, whatever the number of steps', () => {
    const answeredIn = (ms: number) =>
      applyAttempt(atBox2, { ...base, ms, steps: 2, countingMs: 3000 });
    expect(answeredIn(18_999)).toMatchObject({ box: 3, fluent: false });
    expect(answeredIn(19_000).box).toBe(2);
    expect(answeredIn(8999).fluent).toBe(true);
    expect(answeredIn(9000).fluent).toBe(false);
  });

  it('gives nothing to a wrong answer, a hint or a second try', () => {
    const slow = { ...base, ms: 9000, countingMs: NINE_THINGS };
    expect(applyAttempt(atBox2, { ...slow, correct: false })).toMatchObject({ box: 1, streak: 0 });
    for (const unclean of [{ usedHint: true }, { firstTry: false }])
      expect(applyAttempt(atBox2, { ...slow, ...unclean })).toMatchObject({
        box: 2,
        streak: 0,
        fluent: false,
      });
  });

  it('keeps the time the answer really took', () => {
    const { totalMs } = applyAttempt(atBox2, { ...base, ms: 20_000, countingMs: NINE_THINGS });
    expect(totalMs).toBe(20_000);
  });

  it('changes nothing when there is nothing to count', () => {
    for (const steps of [undefined, 1, 5])
      for (const ms of [0, 2999, 3000, 7999, 8000, 14_999, 15_000, 39_999, 40_000]) {
        const attempt = { ...base, ms, steps };
        const today = applyAttempt(atBox2, attempt);
        expect(today).toMatchObject({
          box: ms < LEITNER.advanceMs * (steps ?? 1) ? 3 : 2,
          fluent: ms < LEITNER.fluentMs * (steps ?? 1),
        });
        expect(applyAttempt(atBox2, { ...attempt, countingMs: 0 })).toEqual(today);
      }
  });
});
