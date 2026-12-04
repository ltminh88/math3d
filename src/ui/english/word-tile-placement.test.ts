import { describe, expect, it } from 'vitest';
import { helpPlacement, revealPlacement } from './word-tile-placement';

const BALL = ['b', 'a', 'l', 'l'];

describe('word tile placement with a repeated letter', () => {
  it('help places the first letter that is not right yet', () => {
    // tiles: 0 l, 1 b, 2 l, 3 a
    const tiles = ['l', 'b', 'l', 'a'];
    expect(helpPlacement(BALL, tiles, [null, null, null, null])).toEqual({ slot: 0, tile: 1 });
    expect(helpPlacement(BALL, tiles, [3, null, null, null])).toEqual({ slot: 0, tile: 1 });
    expect(helpPlacement(BALL, tiles, [1, 3, null, null])).toEqual({ slot: 2, tile: 0 });
  });

  it('help never takes an "l" that already sits right, it takes the other one', () => {
    const tiles = ['l', 'b', 'l', 'a'];
    expect(helpPlacement(BALL, tiles, [1, 3, 0, null])).toEqual({ slot: 3, tile: 2 });
    expect(helpPlacement(BALL, tiles, [1, 3, null, 2])).toEqual({ slot: 2, tile: 0 });
  });

  it('help may move a right letter out of a wrong slot, and stops once all are right', () => {
    const tiles = ['l', 'b', 'l', 'a'];
    expect(helpPlacement(BALL, tiles, [3, 1, 0, 2])).toEqual({ slot: 0, tile: 1 });
    expect(helpPlacement(BALL, tiles, [1, 3, 2, 0])).toBeNull();
  });

  it('an extra tile is never placed', () => {
    const tiles = ['t', 'a', 'c', 'p'];
    expect(revealPlacement(['c', 'a', 't'], tiles)).toEqual([2, 1, 0]);
    expect(helpPlacement(['c', 'a', 't'], tiles, [3, null, null])).toEqual({ slot: 0, tile: 2 });
  });

  it('reveal gives every slot its own tile, both "l" tiles used once', () => {
    const tiles = ['l', 'b', 'l', 'a'];
    const placed = revealPlacement(BALL, tiles);
    expect(placed).toEqual([1, 3, 0, 2]);
    expect(new Set(placed).size).toBe(4);
    expect(placed.map((t) => tiles[t])).toEqual(BALL);
  });
});
