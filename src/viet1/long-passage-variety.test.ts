import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { STAGE21_PASSAGES } from './passages-stage21';
import { STAGE22_PASSAGES } from './passages-stage22';
import { findInPassage } from './viet-find-in-sentence';

const NUMBERS = new Set(['một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười']);

const numbersOf = (sentence: string): string =>
  sentence
    .toLowerCase()
    .split(/[\s.,!?]+/)
    .filter((syllable) => NUMBERS.has(syllable))
    .join(' ');

describe('the long passages keep their variety', () => {
  it('a passage with many rhymes is asked about no more often than the others', () => {
    const asked = new Map<string, number>();
    const rng = mulberry32(21);
    const deals = 6400;
    for (let deal = 0; deal < deals; deal++) {
      const passage = String(findInPassage(rng, 21, 3, STAGE21_PASSAGES).story.params?.passage);
      asked.set(passage, (asked.get(passage) ?? 0) + 1);
    }
    expect(asked.size).toBe(STAGE21_PASSAGES.length);
    const evenShare = deals / asked.size;
    expect(Math.max(...asked.values())).toBeLessThan(evenShare * 1.5);
    expect(Math.min(...asked.values())).toBeGreaterThan(evenShare / 1.5);
  });

  // A child who only compares the numbers must not get every statement right.
  it('at least half of the wrong statements of stage 22 keep the number of their passage', () => {
    const keepsTheNumber = STAGE22_PASSAGES.filter(
      ({ says }) => says && numbersOf(says.wrong) === numbersOf(says.right),
    );
    expect(keepsTheNumber.length).toBeGreaterThanOrEqual(STAGE22_PASSAGES.length / 2);
  });
});
