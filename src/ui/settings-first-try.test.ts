import { describe, expect, it } from 'vitest';
import { firstTryPercent } from './settings-first-try';

describe('firstTryPercent', () => {
  it('is 0 with no questions', () => {
    expect(firstTryPercent([])).toBe(0);
    expect(firstTryPercent([{ attempts: 0, correct: 0 }])).toBe(0);
  });

  it('counts only the recorded first tries, retries do not repair them', () => {
    // Three questions, each missed first then answered right: attempts/correct say
    // 100 %, the mask (three zeros) says 0 %.
    expect(firstTryPercent([{ attempts: 6, correct: 3, recent: 0, recentCount: 3 }])).toBe(0);
    // Two right first tries, one wrong: 66 %, floored, never 100.
    expect(firstTryPercent([{ attempts: 4, correct: 3, recent: 0b011, recentCount: 3 }])).toBe(66);
  });

  it('reads only the low recentCount bits, at most ten', () => {
    // Bits above the recorded count are stale and must not count.
    expect(
      firstTryPercent([{ attempts: 20, correct: 20, recent: 0b1111111111, recentCount: 2 }]),
    ).toBe(100);
    expect(
      firstTryPercent([{ attempts: 30, correct: 30, recent: 0b11111111110, recentCount: 25 }]),
    ).toBe(90);
  });

  it('falls back to the correct share of the last ten attempts for old records', () => {
    expect(firstTryPercent([{ attempts: 4, correct: 3 }])).toBe(75);
    expect(firstTryPercent([{ attempts: 100, correct: 50 }])).toBe(50);
    expect(firstTryPercent([{ attempts: 3, correct: 3 }])).toBe(100);
  });

  it('floors exact percents without losing one to float error', () => {
    // 29 of 50 first tries is exactly 58 %; (29/50)*100 in float is
    // 57.999... and used to floor to 57.
    const skill = (right: number) => ({
      attempts: 10,
      correct: right,
      recent: (1 << right) - 1,
      recentCount: 10,
    });
    expect(firstTryPercent([skill(6), skill(6), skill(6), skill(6), skill(5)])).toBe(58);
    // An old record: 14 of 25 is exactly 56 %, not 55.
    expect(firstTryPercent([{ attempts: 25, correct: 14 }])).toBe(56);
    // 999 of 1000 floors to 99, never rounds up to 100.
    const many = Array.from({ length: 100 }, (_, i) => skill(i === 0 ? 9 : 10));
    expect(firstTryPercent(many)).toBe(99);
  });

  it('adds every skill together before dividing', () => {
    expect(
      firstTryPercent([
        { attempts: 10, correct: 10, recent: 0b1111111111, recentCount: 10 },
        { attempts: 10, correct: 5, recent: 0, recentCount: 10 },
      ]),
    ).toBe(50);
    expect(
      firstTryPercent([
        { attempts: 2, correct: 2, recent: 0b11, recentCount: 2 },
        { attempts: 8, correct: 4 },
      ]),
    ).toBe(60);
  });
});
