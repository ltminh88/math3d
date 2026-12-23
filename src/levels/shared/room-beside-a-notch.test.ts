// The page draws under the notch of a phone held sideways. What a child has to see, count or drag
// may not stand there, so the strips a notch reserves are no room for the scene.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type Edges, roomBetweenCards, roomInLevel } from './room-between-cards';

const edges = (left: number, top: number, right: number, bottom: number): Edges => ({
  left,
  top,
  right,
  bottom,
});
const CANVAS = edges(0, 0, 852, 343);
/** Leave button, guide, progress card and the panel in the right half. */
const CARDS = [
  edges(59, 16, 199, 60),
  edges(59, 64, 330, 127),
  edges(59, 298, 220, 322),
  edges(420, 6, 793, 322),
];
const STREET = { width: 18, height: 6 };
const STRIPS = { left: 59, top: 0, right: 59, bottom: 21 };

const box = (at: Edges) => ({
  getBoundingClientRect: () => ({ ...at, height: at.bottom - at.top }),
});
const elements = (cards: readonly Edges[]) => cards.map(box) as unknown as HTMLElement[];

describe('room beside a notch', () => {
  it('starts and ends beside the strips and is still measured from the canvas', () => {
    const room = roomBetweenCards(CANVAS, CARDS, STREET, STRIPS);
    expect(room).toMatchObject({ coverLeft: 59, coverTop: 127, coverRight: 432 });
    expect(room.scale).toBeCloseTo((420 - 59) / 18);
    expect(roomBetweenCards(CANVAS, [], STREET, STRIPS)).toMatchObject({
      coverLeft: 59,
      coverTop: 0,
      coverRight: 59,
      coverBottom: 21,
    });
  });

  it('is as large as ever where nothing is reserved', () => {
    const none = { left: 0, top: 0, right: 0, bottom: 0 };
    expect(roomBetweenCards(CANVAS, CARDS, STREET, none)).toEqual(
      roomBetweenCards(CANVAS, CARDS, STREET),
    );
  });

  describe('in a level', () => {
    afterEach(() => vi.unstubAllGlobals());

    const inLevel = (reserved: Record<string, string>) => {
      vi.stubGlobal('getComputedStyle', () => ({
        getPropertyValue: (name: string) => reserved[name] ?? '',
      }));
      const [canvas] = elements([CANVAS]);
      const ui = { querySelectorAll: () => elements(CARDS.slice(0, 1)) };
      return roomInLevel(
        { canvas: canvas as HTMLCanvasElement, ui: ui as unknown as HTMLElement },
        elements(CARDS.slice(1)),
        STREET,
      );
    };

    it('the strips are the ones the level layer names', () => {
      const names = { '--safe-left': '59px', '--safe-right': '59px', '--safe-bottom': '21px' };
      expect(inLevel(names)).toEqual(roomBetweenCards(CANVAS, CARDS, STREET, STRIPS));
      expect(inLevel(names)).toMatchObject({ coverLeft: 59, coverTop: 127, coverRight: 432 });
    });

    it('a layer that names none leaves the whole canvas', () => {
      expect(inLevel({})).toEqual(roomBetweenCards(CANVAS, CARDS, STREET));
    });
  });
});
