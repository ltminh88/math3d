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
