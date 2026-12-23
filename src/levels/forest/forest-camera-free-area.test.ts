// The clearing stays in the part of the canvas the cards leave free: friends with the count above
// their heads, baskets, and the fruit pile in front of them.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { ForestCamera, type FreeArea } from './forest-camera';
import { animalPosition, groupCenter, PILE_CENTER } from './forest-layout';

/** The chip with a friend's count stands on this point above the head and is 32 px high. */
const HEAD_HEIGHT = 2;
const CHIP_PX = 32;
const MAT_RADIUS = 1.15;

const AREAS: Record<string, FreeArea> = {
  'phone upright': {
    width: 360,
    height: 640,
    coverLeft: 0,
    coverTop: 126,
    coverRight: 0,
    coverBottom: 338,
  },
  'phone sideways': {
    width: 667,
    height: 375,
    coverLeft: 180,
    coverTop: 0,
    coverRight: 0,
    coverBottom: 168,
  },
  "phone sideways with Safari's bars": {
    width: 812,
    height: 325,
    coverLeft: 218,
    coverTop: 0,
    coverRight: 0,
    coverBottom: 195,
  },
  'the lowest phone, hint and remark open': {
    width: 667,
    height: 331,
    coverLeft: 180,
    coverTop: 0,
    coverRight: 0,
    coverBottom: 245,
  },
  'tablet, panel below': {
    width: 1024,
    height: 768,
    coverLeft: 0,
    coverTop: 100,
    coverRight: 0,
    coverBottom: 412,
  },
  'desktop, panel beside': {
    width: 1280,
    height: 800,
    coverLeft: 0,
    coverTop: 76,
    coverRight: 356,
    coverBottom: 0,
  },
};

const onScreen = (view: ForestCamera, area: FreeArea, x: number, y: number, z: number) => {
  const p = new Vector3(x, y, z).project(view.camera);
  return { x: ((p.x + 1) / 2) * area.width, y: ((1 - p.y) / 2) * area.height };
};

const viewOf = (area: FreeArea, friends: number): ForestCamera => {
  const view = new ForestCamera();
  view.setArea(area);
  view.setExtent(Math.max(3.2, ((friends - 1) / 2) * 2.3 + 1.2));
  return view;
};

describe('the clearing in the room between the cards', () => {
  for (const [name, area] of Object.entries(AREAS))
    for (const friends of [2, 5])
      it(`shows ${friends} friends, their counts and the pile: ${name}`, () => {
        const view = viewOf(area, friends);
        const top = area.coverTop ?? 0;
        const left = area.coverLeft ?? 0;
        const bottom = area.height - area.coverBottom;
        const right = area.width - area.coverRight;
        for (let i = 0; i < friends; i++) {
          const { x, z } = animalPosition(groupCenter('share', i, friends));
          const head = onScreen(view, area, x, HEAD_HEIGHT, z);
          expect(head.y - CHIP_PX).toBeGreaterThanOrEqual(top);
          expect(head.x - CHIP_PX / 2).toBeGreaterThanOrEqual(left);
          expect(head.x + CHIP_PX / 2).toBeLessThanOrEqual(right);
          expect(onScreen(view, area, x, 0, z).y).toBeLessThan(bottom);
        }
        const mat = onScreen(view, area, PILE_CENTER.x, 0.1, PILE_CENTER.z + MAT_RADIUS);
        expect(mat.y).toBeLessThanOrEqual(bottom + 1);
      });

  it('looks from high above where there is room, and flatter where the room is low', () => {
    const height = (view: ForestCamera) => {
      const { y, z } = view.camera.position;
      return (Math.atan2(y, z + 0.5) * 180) / Math.PI;
    };
    expect(height(viewOf(AREAS['desktop, panel beside'] as FreeArea, 2))).toBeCloseTo(47.8, 0);
    expect(height(viewOf(AREAS['phone sideways'] as FreeArea, 2))).toBeLessThan(35);
  });

  it('keeps the counts of neighbouring baskets apart in the lowest room', () => {
    const area = AREAS['the lowest phone, hint and remark open'] as FreeArea;
    const view = viewOf(area, 2);
    const [first, second] = [0, 1].map((i) => {
      const { x, z } = groupCenter('pack', i, 5);
      return onScreen(view, area, x, 1, z).x;
    }) as [number, number];
    // The smallest count of one digit is 18 px wide.
    expect(second - first).toBeGreaterThan(18);
  });

  it('is flattest in the lowest room, where every pixel of height counts', () => {
    const area = AREAS['the lowest phone, hint and remark open'] as FreeArea;
    const { y, z } = viewOf(area, 2).camera.position;
    expect((Math.atan2(y, z + 0.5) * 180) / Math.PI).toBeLessThan(20);
  });

  it('makes a friend at least 24 px high on the lowest phone', () => {
    const area = AREAS["phone sideways with Safari's bars"] as FreeArea;
    const view = viewOf(area, 2);
    const { x, z } = animalPosition(groupCenter('share', 0, 2));
    const feet = onScreen(view, area, x, 0, z).y;
    expect(feet - onScreen(view, area, x, 1.5, z).y).toBeGreaterThan(24);
  });
});
