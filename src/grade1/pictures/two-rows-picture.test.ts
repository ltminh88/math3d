// Two rows to compare: how wide the drawing stands, and where the last hint's pair
// lines end — at the middle of each thing, slanting to a sparse row.
import { describe, expect, it } from 'vitest';
import { pairLineEnds, twoRowsWidth } from './two-rows-picture';

describe('two rows to compare', () => {
  it('stands as wide as one line, however many things a row holds', () => {
    // Five across at a pitch of 120: nine over seven is two lines of five, not nine wide.
    expect(twoRowsWidth(9, 7)).toBe(600);
    expect(twoRowsWidth(7, 7)).toBe(600);
    expect(twoRowsWidth(5, 3)).toBe(600);
    expect(twoRowsWidth(3, 2)).toBe(360);
    // A sparse row stands wider thing to thing, still only one line of it.
    expect(twoRowsWidth(9, 7, 'top')).toBe(750);
    expect(twoRowsWidth(4, 3, 'top')).toBe(600);
  });

  it('joins the middle of each thing to the middle of its partner', () => {
    // Four over four, the top row sparse at a pitch of 150, the bottom at 120: every
    // top thing gets its own line, the fourth included.
    expect([0, 1, 2, 3].map((column) => pairLineEnds(column, 'top'))).toEqual([
      { x1: 75, x2: 60 },
      { x1: 225, x2: 180 },
      { x1: 375, x2: 300 },
      { x1: 525, x2: 420 },
    ]);
    expect([0, 1, 2].map((column) => pairLineEnds(column, 'bottom'))).toEqual([
      { x1: 60, x2: 75 },
      { x1: 180, x2: 225 },
      { x1: 300, x2: 375 },
    ]);
    expect(pairLineEnds(2)).toEqual({ x1: 300, x2: 300 });
  });
});
