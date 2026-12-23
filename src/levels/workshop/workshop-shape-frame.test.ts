// The frame around a drawn shape: a low rectangle stood in a frame 200 high with two empty bands,
// and wherever the height is short (a phone held sideways) the bands shrank its numbers to 5 px.
import { describe, expect, it } from 'vitest';
import type { GeoScene } from '../../geometry/geo-scene-types';
import { shapeOutline, sideLabelPoint } from './workshop-shape-svg';

const rect = (width: number, height: number): GeoScene =>
  ({ kind: 'rect', width, height, unit: 'cm', showWidth: true, showHeight: true }) as GeoScene;
const polygon = (sides: number): GeoScene =>
  ({
    kind: 'side-polygon',
    sides: Array.from({ length: sides }, () => ({ length: 4, known: true })),
  }) as unknown as GeoScene;

const SHAPES: [string, GeoScene][] = [
  ['a long low rectangle', rect(14, 2)],
  ['a wide rectangle', rect(6, 3)],
  ['a square', rect(5, 5)],
  ['a tall rectangle', rect(3, 9)],
  ['a triangle', polygon(3)],
  ['a quadrilateral', polygon(4)],
];

/** How far a side's label reaches from its middle, and how far a gate pushes its label down. */
const LABEL = { above: 11, below: 9 };
const GATE_DROP = 8;

describe('the frame of a workshop shape', () => {
  it.each(SHAPES)('leaves no empty band above or below %s', (_, scene) => {
    const { corners, height } = shapeOutline(scene);
    const ys = corners.map(([, y]) => y);
    expect(Math.min(...ys)).toBeLessThanOrEqual(51);
    expect(height - Math.max(...ys)).toBeLessThanOrEqual(46);
  });

  it.each(SHAPES)('keeps every side label of %s inside', (_, scene) => {
    const outline = shapeOutline(scene);
    outline.corners.forEach((_corner, side) => {
      const [x, y] = sideLabelPoint(outline, side);
      expect(y - LABEL.above).toBeGreaterThanOrEqual(0);
      expect(y + LABEL.below + GATE_DROP).toBeLessThanOrEqual(outline.height);
      expect(x).toBeGreaterThan(24);
      expect(x).toBeLessThan(outline.width - 24);
    });
  });

  it('draws a low rectangle as large as before', () => {
    const { corners } = shapeOutline(rect(14, 2));
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(208);
    expect(Math.max(...ys) - Math.min(...ys)).toBe(40);
  });
});
