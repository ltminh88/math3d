// The length beside an upright side: "14 cm" is wider than "4 cm" and stood on the dashes of its
// own side, while a one-digit length had room to spare.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoScene } from '../../geometry/geo-scene-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { measPerimeterPolygon } from '../../measurement/perimeter-generators';
import { type Pt, shapeOutline, sideLabel } from './workshop-shape-svg';

/** How wide the 15 px letters of a length are, measured in a browser, and half the dashes. */
const WIDTH: Record<number, number> = { 4: 34, 5: 43 };
const HALF_SIDE = 2.5;

const rect = (width: number, height: number): GeoScene =>
  ({ kind: 'rect', width, height, unit: 'cm', showWidth: true, showHeight: true }) as GeoScene;

beforeEach(() => {
  vi.stubGlobal('document', {
    createElementNS: () => {
      const attrs = new Map<string, string>();
      return {
        setAttribute: (name: string, value: string) => void attrs.set(name, value),
        getAttribute: (name: string) => attrs.get(name),
      };
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

/** Room between a length and its upright side, and how far the letters are inside the frame. */
function room(scene: GeoScene, side: number, text: string) {
  const outline = shapeOutline(scene);
  const [a, b] = [outline.corners[side], outline.corners[(side + 1) % outline.corners.length]];
  const [from, to] = [a as Pt, b as Pt];
  const x = Number(sideLabel(outline, side, text).getAttribute('x'));
  const half = (WIDTH[text.length] as number) / 2;
  return {
    upright: Math.abs(from[0] - to[0]) < 1,
    beside: Math.abs(x - (from[0] + to[0]) / 2) - half - HALF_SIDE,
    inside: Math.min(x - half, outline.width - x - half),
  };
}

describe('the length of an upright side', () => {
  it.each(['4 cm', '14 cm'])('keeps "%s" off its side and inside the picture', (text) => {
    for (const scene of [rect(20, 14), rect(14, 14), rect(5, 4), rect(16, 4)])
      for (const side of [1, 3]) {
        const { upright, beside, inside } = room(scene, side, text);
        expect(upright).toBe(true);
        expect(beside).toBeGreaterThanOrEqual(2);
        expect(inside).toBeGreaterThanOrEqual(0);
      }
  });

  it('keeps every length of a polygon inside the picture', () => {
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 200; seed++) {
        const { scene } = measPerimeterPolygon(mulberry32(seed), tier);
        if (scene.kind !== 'side-polygon') continue;
        scene.sides.forEach((length, side) => {
          const { inside } = room(scene, side, `${length} cm`);
          expect(inside, `tier ${tier} seed ${seed} side ${side}`).toBeGreaterThanOrEqual(0);
        });
      }
  });
});
