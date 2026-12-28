// The pictures a child counts by touching, before they reach the glass: where the things stand,
// that a strewn picture is the same every time its seed is asked for, and how many things each
// kind of picture gives the child to touch.
import { describe, expect, it } from 'vitest';
import { thingsToTouch } from '../counting-time';
import { hasGrade1Picture } from './grade1-picture-registry';
import type { Grade1Scene } from './grade1-scenes';
import { CELL, countingShape, GROUND, gridSpots, strewnSpots } from './thing-layout';
import { twoRowsWidth } from './two-rows-picture';

describe('where the things stand', () => {
  it('keeps twenty things in four rows of five, grounds apart', () => {
    const laid = gridSpots(20);
    expect(laid.width).toBe(5 * CELL);
    expect(laid.height).toBe(4 * CELL);
    for (const [i, one] of laid.spots.entries())
      for (const other of laid.spots.slice(i + 1)) {
        const apart = Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y));
        expect(apart).toBeGreaterThanOrEqual(GROUND + 16);
      }
  });

  it('draws few things in a narrower picture, so they stand larger', () => {
    expect(gridSpots(1).width).toBe(3 * CELL);
    expect(gridSpots(3).width).toBe(3 * CELL);
    expect(gridSpots(5).width).toBe(5 * CELL);
    expect(gridSpots(5).height).toBe(CELL);
  });

  it('strews the same way for the same seed, and another way for another', () => {
    expect(strewnSpots(9, 42)).toEqual(strewnSpots(9, 42));
    expect(strewnSpots(9, 42).spots).not.toEqual(strewnSpots(9, 43).spots);
  });

  it('never strews two grounds into each other or out of the picture', () => {
    for (const seed of [1, 2, 3, 7, 42, 2026]) {
      const laid = strewnSpots(20, seed);
      for (const spot of laid.spots) {
        expect(spot.x - GROUND / 2).toBeGreaterThanOrEqual(0);
        expect(spot.x + GROUND / 2).toBeLessThanOrEqual(laid.width);
        expect(spot.y - GROUND / 2).toBeGreaterThanOrEqual(0);
        expect(spot.y + GROUND / 2).toBeLessThanOrEqual(laid.height);
      }
      for (const [i, one] of laid.spots.entries())
        for (const other of laid.spots.slice(i + 1)) {
          const apart = Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y));
          expect(apart, `seed ${seed}`).toBeGreaterThan(GROUND);
        }
    }
  });
});

describe('the shape of a picture of things to count', () => {
  it('stands five things in two rows and ten in three columns', () => {
    const five = gridSpots(5, countingShape(5));
    expect(five.width).toBe(3 * CELL);
    expect(new Set(five.spots.map((spot) => spot.y)).size).toBe(2);
    const ten = gridSpots(10, countingShape(10));
    expect(ten.width).toBe(3 * CELL);
    expect(new Set(ten.spots.map((spot) => spot.x)).size).toBe(3);
    expect(gridSpots(20, countingShape(20)).width).toBe(5 * CELL);
  });

  it('strews things into random cells of a grid with spare cells', () => {
    const rows = gridSpots(9, countingShape(9));
    const strewn = strewnSpots(9, 42, countingShape(9));
    expect(strewn.spots.map(({ x, y }) => [x, y])).not.toEqual(
      rows.spots.map(({ x, y }) => [x, y]),
    );
    expect(strewnSpots(9, 42, countingShape(9))).toEqual(strewn);
    expect(strewnSpots(9, 43, countingShape(9)).spots).not.toEqual(strewn.spots);
    // Every thing stands in its own cell, with cells to spare.
    const cells = new Set(strewn.spots.map(({ x, y }) => `${x},${y}`));
    expect(cells.size).toBe(9);
    expect((strewn.width / CELL) * (strewn.height / CELL)).toBeGreaterThan(9);
  });
});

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
});

describe('the things a picture gives a child to touch', () => {
  const scenes: readonly (readonly [Grade1Scene, number])[] = [
    [{ kind: 'g1-things-to-count', thing: 'apple', count: 9, layout: 'strewn', seed: 1 }, 9],
    [{ kind: 'g1-ten-frame', thing: 'apple', count: 7 }, 7],
    [{ kind: 'g1-ten-frame', thing: 'apple', count: 0 }, 0],
    [{ kind: 'g1-two-groups', thing: 'apple', first: 3, second: 4, mode: 'join' }, 7],
    [{ kind: 'g1-two-groups', thing: 'apple', first: 3, second: 4, mode: 'hidden' }, 3],
    [{ kind: 'g1-take-away', thing: 'apple', count: 8, taken: 3 }, 8],
    [{ kind: 'g1-two-rows', thing: 'apple', top: 5, bottom: 3 }, 8],
  ];

  it('counts them for every kind of picture, and every kind can be drawn', () => {
    for (const [scene, things] of scenes) {
      expect(thingsToTouch(scene), scene.kind).toBe(things);
      expect(hasGrade1Picture(scene.kind), scene.kind).toBe(true);
    }
  });
});
