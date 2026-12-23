// Which house or parcel is drawn under the finger: the boards on the glass first, then the nearest
// of the real houses.
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { PointerEventInfo } from '../../core/input/pointer-input';
import { buildCityDiorama } from './city-diorama-builder';
import { HOUSE_X, HOUSE_Z } from './city-layout';
import { cityPictureFinder } from './city-picture-finder';

const { houses } = buildCityDiorama(new Scene());
afterEach(() => {
  houses.visible = true;
});

const board = (id: string, left: number, top: number) => ({
  dataset: { id },
  getBoundingClientRect: () => ({ left, top, right: left + 40, bottom: top + 20 }),
});

/** Looks from `from` straight at `to`; `boards` as they follow each other in the page. */
function look(from: Vector3, to: Vector3, boards: ReturnType<typeof board>[] = []) {
  const camera = new PerspectiveCamera(40, 1, 0.5, 150);
  camera.position.copy(from);
  camera.lookAt(to);
  camera.updateMatrixWorld();
  const find = cityPictureFinder({ children: boards } as unknown as HTMLElement, houses, camera);
  /** The finger is at (x, y) of the page, and in the middle of what the camera sees. */
  return (x = 0, y = 0, dragging = false) =>
    find({ clientX: x, clientY: y, ndc: { x: 0, y: 0 } } as PointerEventInfo, dragging);
}

const wallOf = (house: number) => new Vector3(HOUSE_X[house], 1.5, HOUSE_Z);
const inFrontOf = (at: Vector3) => at.clone().add(new Vector3(0, 6, 12));

describe('the house under a finger', () => {
  it.each([0, 1, 2, 3])('is found by its picture: house %i', (house) => {
    expect(look(inFrontOf(wallOf(house)), wallOf(house))()).toBe(`house:${house}`);
  });

  it('is the nearest one when several stand behind each other', () => {
    const [first, last] = [wallOf(0), wallOf(3)];
    expect(look(new Vector3(20, 1.5, HOUSE_Z), first)()).toBe('house:3');
    expect(look(new Vector3(-20, 1.5, HOUSE_Z), last)()).toBe('house:0');
  });

  it('is none in the gap between two houses, on the road or in the sky', () => {
    const gap = wallOf(1).lerp(wallOf(2), 0.5);
    expect(look(inFrontOf(gap), gap)()).toBeNull();
    const road = new Vector3(HOUSE_X[1], 0, 1);
    expect(look(inFrontOf(road), road)()).toBeNull();
    const sky = new Vector3(HOUSE_X[1], 9, HOUSE_Z);
    expect(look(inFrontOf(sky), sky)()).toBeNull();
  });

  it('is none while the tall building stands in their place', () => {
    const finger = look(inFrontOf(wallOf(1)), wallOf(1), [board('floor:2', 100, 100)]);
    houses.visible = false;
    expect(finger()).toBeNull();
    expect(finger(120, 110)).toBeNull();
  });
});

describe('the boards that hang over the street', () => {
  const boards = [board('house:3', 100, 100), board('parcel:0', 200, 100)];
  const finger = look(inFrontOf(wallOf(1)), wallOf(1), [...boards, board('parcel:1', 220, 100)]);

  it('count before the house behind them', () => {
    expect(finger(120, 110)).toBe('house:3');
    expect(finger(205, 110)).toBe('parcel:0');
    // A finger beside, above or below them is on the house.
    for (const [x, y] of [
      [99, 110],
      [141, 110],
      [120, 99],
      [120, 121],
    ])
      expect(finger(x, y)).toBe('house:1');
  });

  it('count in the order in which they cover each other', () => {
    expect(finger(230, 110)).toBe('parcel:1');
  });

  it('let a parcel in the hand pass, but not its way to the number of a house', () => {
    expect(finger(230, 110, true)).toBe('house:1');
    expect(finger(120, 110, true)).toBe('house:3');
  });
});
