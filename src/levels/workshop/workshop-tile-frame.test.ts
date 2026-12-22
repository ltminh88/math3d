// The tiling board draws only the part of the grid the shape occupies: empty
// outer rows and columns are not drawn, while cell coordinates stay the
// shape's own so tiling and "place a row" still address the same cells.
import { describe, expect, it } from 'vitest';
import { tileFrame } from './workshop-tile-grid-view';

describe('tile board frame', () => {
  it('trims empty outer rows and columns, keeping the origin', () => {
    expect(
      tileFrame([
        [2, 1],
        [3, 1],
        [2, 2],
      ]),
    ).toEqual({ x0: 2, y0: 1, w: 2, h: 2 });
  });

  it('keeps a shape that starts at the origin whole', () => {
    expect(
      tileFrame([
        [0, 0],
        [4, 0],
        [0, 3],
      ]),
    ).toEqual({ x0: 0, y0: 0, w: 5, h: 4 });
  });
});
