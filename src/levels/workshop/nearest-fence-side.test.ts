import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { measPerimeterPolygon } from '../../measurement/perimeter-generators';
import { type FenceLine, nearestFenceSide } from './nearest-fence-side';
import { type Pt, shapeOutline } from './workshop-shape-svg';

const linesOf = (corners: readonly Pt[]): FenceLine[] =>
  corners.map((from, side) => ({ side, from, to: corners[(side + 1) % corners.length] as Pt }));

describe('the side of the fence a finger means', () => {
  it('is the side itself for a tap on its middle, whichever band lies on top', () => {
    const wrong: string[] = [];
    let shapes = 0;
    for (const tier of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 300; seed++) {
        const { scene } = measPerimeterPolygon(mulberry32(seed), tier);
        if (scene.kind !== 'side-polygon') continue;
        shapes++;
        const lines = linesOf(shapeOutline(scene).corners);
        for (const { side, from, to } of lines) {
          const middle: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
          for (const onTop of lines) {
            const meant = nearestFenceSide(middle, lines, onTop.side);
            if (meant !== side) wrong.push(`${scene.sides.join(',')}: side ${side} gave ${meant}`);
          }
        }
      }
    }
    expect(shapes).toBeGreaterThan(300);
    expect(wrong).toEqual([]);
  });

  it('is the side that took the tap at a corner, where two are equally near', () => {
    const lines = linesOf([
      [0, 0],
      [100, 0],
      [100, 60],
      [0, 60],
    ]);
    expect(nearestFenceSide([100, 0], lines, 0)).toBe(0);
    expect(nearestFenceSide([100, 0], lines, 1)).toBe(1);
  });

  it('never names a side that is not among the lines, such as the wall of a house', () => {
    const lines = linesOf([
      [0, 0],
      [100, 0],
      [100, 60],
      [0, 60],
    ]).slice(1);
    expect(nearestFenceSide([50, 0], lines, 1)).toBe(1);
    expect(nearestFenceSide([10, 0], lines, 3)).toBe(3);
  });
});
