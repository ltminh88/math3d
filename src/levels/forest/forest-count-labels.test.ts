// The counts over friends and baskets are as large as the distance to the neighbour allows.
import { describe, expect, it } from 'vitest';
import { countSize } from './forest-count-labels';

/** Widest count in each size, as drawn: a sign and two digits, or two digits alone (CSS px). */
const WIDEST = { wide: 56, stacked: 38, small: 27, least: 20 };

describe('the size of the counts', () => {
  it('is the largest whose widest count stays clear of the neighbour', () => {
    for (let apart = 21; apart <= 200; apart++)
      expect(WIDEST[countSize(apart)], `${apart} px apart`).toBeLessThan(apart);
  });

  it('is full size as soon as there is room, and for a count that stands alone', () => {
    expect(countSize(60)).toBe('wide');
    expect(countSize(Number.POSITIVE_INFINITY)).toBe('wide');
  });

  it('gets smaller step by step', () => {
    expect([59, 41, 29].map(countSize)).toEqual(['stacked', 'small', 'least']);
  });
});
