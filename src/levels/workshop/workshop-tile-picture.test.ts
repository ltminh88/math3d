// On a phone held sideways the tiling board is a picture: it shrinks to the room the question
// leaves, which squares that a finger has to hit one by one cannot. The two shapes of a question
// are compared by eye, so one square is as large in both; a tap lays the tile it falls on.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoScene, Point } from '../../geometry/geo-scene-types';
import { createTileGridView } from './workshop-tile-grid-view';

/** Just enough of an element for the view: classes, attributes, children and one kind of event. */
class Node {
  className = '';
  textContent = '';
  disabled = false;
  readonly children: Node[] = [];
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  readonly properties = new Map<string, string>();
  readonly style = {
    setProperty: (name: string, value: string) => this.properties.set(name, value),
  };
  private readonly classes = new Set<string>();
  private readonly onClick: ((event: { target: unknown }) => void)[] = [];
  readonly classList = {
    toggle: (name: string, on: boolean) =>
      on ? this.classes.add(name) : this.classes.delete(name),
  };
  get names(): string[] {
    return [...this.classes, ...(this.attributes.get('class') ?? this.className).split(' ')];
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }
  addEventListener(_type: string, handler: (event: { target: unknown }) => void): void {
    this.onClick.push(handler);
  }
  append(...nodes: Node[]): void {
    this.children.push(...nodes);
  }
  tap(target: unknown): void {
    for (const handler of this.onClick) handler({ target });
  }
  all(name: string): Node[] {
    const own = this.children.filter((child) => child.names.includes(name));
    return [...own, ...this.children.flatMap((child) => child.all(name))];
  }
}

const HOOK: Point[] = [
  [3, 0],
  [3, 1],
  [3, 2],
  [4, 2],
];
const BAR: Point[] = [
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
];

function board(...shapes: Point[][]) {
  const groups = shapes.map((cells, i) => ({ label: 'AB'[i], cells }));
  const scene = { kind: 'cells', groups } as unknown as GeoScene;
  const words = ((key: string) => key) as unknown as Parameters<typeof createTileGridView>[2];
  const view = createTileGridView(scene, shapes, words, () => {});
  const element = view.element as unknown as Node;
  return { view, element, pictures: element.all('workshop-tile-picture') as [Node, ...Node[]] };
}
const placeOf = (tile: Node): number[] => [Number(tile.dataset.x), Number(tile.dataset.y)];
const laid = (picture: Node) => picture.all('tiled').map(placeOf);
/** A finger always lands on something inside a tile. */
const finger = (tile: Node) => ({ closest: () => tile });
const sizeOf = (picture: Node | undefined): number[] =>
  (picture?.attributes.get('viewBox') ?? '').split(' ').map(Number).slice(2);

beforeEach(() => {
  const createElement = () => new Node();
  vi.stubGlobal('document', { createElement, createElementNS: createElement });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the tiling board as a picture', () => {
  it('draws one tile for each square of the shape, in a frame no larger than the shape', () => {
    const [picture] = board(HOOK).pictures;
    expect(picture.all('ws-tile').map(placeOf)).toEqual(HOOK);
    const [width = 0, height = 0] = sizeOf(picture);
    expect(width / height).toBeCloseTo(2 / 3);
  });

  it('keeps a square as large in one shape of a pair as in the other', () => {
    const { element, pictures } = board(HOOK, BAR);
    const [hook = [], bar = []] = pictures.map(sizeOf);
    // Two columns against four, side by side in columns of the page that wide, and both as high
    // as the taller shape: whichever side runs out first, both come out in one scale.
    expect(Number(bar[0]) / Number(hook[0])).toBe(2);
    expect(bar[1]).toBe(hook[1]);
    expect(element.properties.get('--shapes')).toBe('minmax(0, 2fr) minmax(0, 4fr)');
  });

  it('lays the tile under the finger, and lifts it again', () => {
    const { view, pictures } = board(HOOK);
    const [picture] = pictures;
    const tile = picture.all('ws-tile')[2] as Node;
    picture.tap(finger(tile));
    expect(laid(picture)).toEqual([[3, 2]]);
    expect(view.placed()).toBe(1);
    picture.tap(finger(tile));
    expect(laid(picture)).toEqual([]);
    expect(view.placed()).toBe(0);
  });

  it('shows the row the button lays, and lets a tap beside the shape pass', () => {
    const { view, pictures } = board(HOOK);
    const [picture] = pictures;
    view.placeRow();
    expect(laid(picture)).toEqual([[3, 0]]);
    picture.tap({ closest: () => null });
    expect(view.placed()).toBe(1);
  });
});
