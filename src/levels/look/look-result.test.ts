// Stars shown on the Look celebration, from what `startEnglishRun` returns.
// Same thresholds as `starsFor` (scoring.ts): 3 at ≥90% correct, 2 at ≥70%, 1 when the
// run completed, 0 otherwise.
import { describe, expect, it } from 'vitest';
import { lookStarsForResult } from './look-result';

describe('lookStarsForResult', () => {
  it('0 when the run did not complete, or played no round', () => {
    expect(lookStarsForResult({ completed: false, roundsPlayed: 8, correctCount: 8 })).toBe(0);
    expect(lookStarsForResult({ completed: true, roundsPlayed: 0, correctCount: 0 })).toBe(0);
    expect(lookStarsForResult({ completed: false, roundsPlayed: 0, correctCount: 0 })).toBe(0);
  });

  it('3 at 8/8, 2 at 6/8, 1 below 70% when completed', () => {
    expect(lookStarsForResult({ completed: true, roundsPlayed: 8, correctCount: 8 })).toBe(3);
    expect(lookStarsForResult({ completed: true, roundsPlayed: 8, correctCount: 7 })).toBe(2);
    expect(lookStarsForResult({ completed: true, roundsPlayed: 8, correctCount: 6 })).toBe(2);
    expect(lookStarsForResult({ completed: true, roundsPlayed: 8, correctCount: 5 })).toBe(1);
    expect(lookStarsForResult({ completed: true, roundsPlayed: 8, correctCount: 0 })).toBe(1);
  });
});
