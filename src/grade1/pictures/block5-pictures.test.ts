// The pictures of block 5 read back from the drawing: a thing stands where the question says
// it stands, the child and the lorry face the thing in front of them, a counting picture draws
// only its pieces and rings one of them, a real thing's button draws that thing, and every
// thing is the shape the hand-written table says. Runs in node with a stubbed document.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHAPE_PICTURES } from '../shapes-and-place/shape-pictures';
import { LANDMARKS, ON, UNDER, WHERE_THINGS } from '../shapes-and-place/where-table';
import { drawPlaceMark, drawPlaceThing } from './place-things-drawing';
import { shapeInAButton } from './shape-in-a-button';
import { drawShapeObject } from './shape-object-picture';
import { drawShapePicture } from './shape-picture-picture';
import { drawSolidObject } from './solid-object-picture';
import { drawSolidThing } from './solid-things-drawing';
import { drawWhere } from './where-picture';

class FakeSvgElement {
  readonly children: FakeSvgElement[] = [];
  textContent = '';
  readonly style = { setProperty: () => {} };
  private readonly attrs = new Map<string, string>();
  private readonly classes = new Set<string>();
  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
    if (name === 'class') for (const one of value.split(' ')) this.classes.add(one);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  append(...nodes: FakeSvgElement[]): void {
    this.children.push(...nodes);
  }
  addEventListener(): void {}
  get classList(): {
    add: (n: string) => void;
    toggle: (n: string, force?: boolean) => void;
    contains: (n: string) => boolean;
  } {
    return {
      add: (name) => this.classes.add(name),
      toggle: (name, force) => {
        if (force) this.classes.add(name);
        else this.classes.delete(name);
      },
      contains: (name) => this.classes.has(name),
    };
  }
  all(): FakeSvgElement[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
  byClass(name: string): FakeSvgElement[] {
    return this.all().filter((one) => one.classes.has(name));
  }
}

afterEach(() => vi.unstubAllGlobals());
function stubDocument(): void {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeSvgElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
}
const fake = (element: unknown): FakeSvgElement => element as FakeSvgElement;

/** A drawing's shape alone: tags and geometry, never its colour or where it was put. */
function signature(element: FakeSvgElement): string {
  const attrs = ['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'points', 'd']
    .map((name) => element.getAttribute(name) ?? '')
    .join(',');
  return `${element.tag}(${attrs})[${element.children.map(signature).join('')}]`;
}

interface Placed {
  id: string;
  centreX: number;
  centreY: number;
  scaleX: number;
  size: number;
}

/** The things and marks of a place picture, recognised by their drawing, with where they stand. */
function placedIn(scene: Parameters<typeof drawWhere>[0]): Placed[] {
  stubDocument();
  const known = new Map<string, string>();
  for (const thing of WHERE_THINGS) known.set(signature(fake(drawPlaceThing(thing, 0))), thing);
  for (const mark of [...LANDMARKS, 'person', 'lorry'])
    known.set(signature(fake(drawPlaceMark(mark))), mark);
  const { element } = drawWhere(scene);
  return fake(element)
    .children.filter((one) => one.tag === 'g')
    .map((group) => {
      const transform = group.getAttribute('transform') ?? '';
      const move = /translate\((-?[\d.]+)[ ,](-?[\d.]+)\)/.exec(transform);
      const shrink = /scale\((-?[\d.]+)(?:[ ,](-?[\d.]+))?\)/.exec(transform);
      const scaleX = Number(shrink?.[1] ?? 1);
      const scaleY = Number(shrink?.[2] ?? shrink?.[1] ?? 1);
      const inner = group.children[0] as FakeSvgElement;
      return {
        id: known.get(signature(inner)) ?? 'unknown',
        centreX: Number(move?.[1] ?? 0) + 60 * scaleX,
        centreY: Number(move?.[2] ?? 0) + 60 * scaleY,
        scaleX,
        size: 120 * Math.abs(scaleX),
      };
    });
}

const fillers = (thing: string): [string, string] =>
  WHERE_THINGS.filter((one) => one !== thing).slice(0, 2) as [string, string];

const byId = (placed: Placed[], id: string): Placed => {
  const found = placed.find((one) => one.id === id);
  if (!found) throw new Error(`no ${id} in ${placed.map((one) => one.id).join(',')}`);
  return found;
};

describe('a place picture stands as the question says', () => {
  it('left, right and on, beside every mark, for every thing', () => {
    for (const mark of LANDMARKS)
      for (const thing of WHERE_THINGS) {
        const placed = placedIn({
          kind: 'g1-where',
          layout: 'side',
          mark,
          a: thing,
          b: fillers(thing)[0],
          c: fillers(thing)[1],
        });
        expect(byId(placed, thing).centreX, `${thing} left of ${mark}`).toBeLessThan(
          byId(placed, mark).centreX,
        );
        const other = placedIn({
          kind: 'g1-where',
          layout: 'side',
          mark,
          a: fillers(thing)[0],
          b: thing,
          c: fillers(thing)[1],
        });
        expect(byId(other, thing).centreX, `${thing} right of ${mark}`).toBeGreaterThan(
          byId(other, mark).centreX,
        );
      }
    for (const thing of WHERE_THINGS)
      for (const mark of ON[thing] ?? []) {
        const placed = placedIn({
          kind: 'g1-where',
          layout: 'side',
          mark,
          a: fillers(thing)[0],
          b: fillers(thing)[1],
          c: thing,
        });
        const on = byId(placed, thing);
        const drawn = byId(placed, mark);
        expect(Math.abs(on.centreX - drawn.centreX), `${thing} on ${mark}`).toBeLessThanOrEqual(1);
        expect(on.centreY, `${thing} on ${mark}`).toBeLessThan(drawn.centreY);
      }
  });

  it('on top of the mark and under it, in the room underneath', () => {
    // The standing surface and the underside of each mark, in the 420 by 300 frame.
    const topOf: Readonly<Record<string, number>> = {
      stool: 165.4,
      table: 155,
      bed: 186.2,
      crate: 141.7,
    };
    const underOf: Readonly<Record<string, number>> = { stool: 190, table: 173, bed: 210 };
    for (const thing of WHERE_THINGS) {
      for (const mark of ON[thing] ?? []) {
        if (mark === 'tree') continue;
        const placed = placedIn({
          kind: 'g1-where',
          layout: 'above',
          mark,
          a: thing,
          b: fillers(thing)[0],
          c: fillers(thing)[1],
        });
        const on = byId(placed, thing);
        expect(
          Math.abs(on.centreY + on.size / 2 - (topOf[mark] as number)),
          `${thing} foot on ${mark}`,
        ).toBeLessThanOrEqual(1);
      }
      for (const mark of UNDER[thing] ?? []) {
        const placed = placedIn({
          kind: 'g1-where',
          layout: 'above',
          mark,
          a: fillers(thing)[0],
          b: thing,
          c: fillers(thing)[1],
        });
        const under = byId(placed, thing);
        expect(Math.abs(under.centreX - byId(placed, mark).centreX)).toBeLessThanOrEqual(1);
        expect(under.centreY - under.size / 2, `${thing} under ${mark}`).toBeGreaterThanOrEqual(
          (underOf[mark] as number) - 24, // the box's empty top may reach higher; the thing may not
        );
        expect(under.centreY + under.size / 2, `${thing} foot under ${mark}`).toBeCloseTo(270, 0);
      }
    }
  });

  it('three in a row, and in front and behind both ways round', () => {
    for (const thing of WHERE_THINGS) {
      const placed = placedIn({
        kind: 'g1-where',
        layout: 'between',
        mark: '',
        a: fillers(thing)[0],
        b: thing,
        c: fillers(thing)[1],
      });
      expect(byId(placed, fillers(thing)[0]).centreX).toBeLessThan(byId(placed, thing).centreX);
      expect(byId(placed, thing).centreX).toBeLessThan(byId(placed, fillers(thing)[1]).centreX);
    }
    for (const mark of ['person', 'lorry'])
      for (const direction of [1, -1]) {
        const placed = placedIn({
          kind: 'g1-where',
          layout: 'front',
          mark,
          a: 'ball',
          b: 'apple',
          c: '',
          direction,
        });
        const facing = byId(placed, mark);
        // Drawn facing right; mirrored only when it faces left, toward the thing in front.
        expect(Math.sign(facing.scaleX), `${mark} facing ${direction}`).toBe(direction);
        expect(Math.sign(byId(placed, 'ball').centreX - facing.centreX)).toBe(direction);
        expect(Math.sign(byId(placed, 'apple').centreX - facing.centreX)).toBe(-direction);
      }
  });
});

describe('a counting picture', () => {
  it('draws only the pieces it is given, each the shape it is, and rings one example', () => {
    for (const picture of SHAPE_PICTURES) {
      for (const places of [
        picture.pieces.map((_one, i) => i),
        picture.pieces.map((_one, i) => i).filter((i) => i % 2 === 0),
      ]) {
        for (const asked of ['triangle', 'square', 'rectangle', 'circle'] as const) {
          stubDocument();
          const { element, hint } = drawShapePicture({
            kind: 'g1-shape-picture',
            picture: picture.id,
            asked,
            pieces: places,
            seed: 0,
          });
          const pieces = fake(element).byClass('g1-shape-piece');
          expect(pieces.length, `${picture.id} pieces`).toBe(places.length);
          pieces.forEach((group, at) => {
            const piece = picture.pieces[places[at] as number];
            const body = group.byClass('g1-flat-shape__body')[0] as FakeSvgElement;
            const drawn =
              body.tag === 'circle'
                ? 'circle'
                : body.tag === 'polygon'
                  ? 'triangle'
                  : Number(body.getAttribute('width')) === Number(body.getAttribute('height'))
                    ? 'square'
                    : 'rectangle';
            expect(drawn, `${picture.id} piece ${places[at]}`).toBe(piece?.shape);
          });
          hint?.(2);
          expect(fake(element).byClass('g1-shape-piece--example').length).toBe(0);
          hint?.(3);
          const ringed = fake(element).byClass('g1-shape-piece--example');
          const askedHere = places.some((place) => picture.pieces[place]?.shape === asked);
          expect(ringed.length, `${picture.id} ringed ${asked}`).toBe(askedHere ? 1 : 0);
          if (ringed.length === 1) {
            const at = pieces.indexOf(ringed[0] as FakeSvgElement);
            expect(picture.pieces[places[at] as number]?.shape).toBe(asked);
          }
        }
      }
    }
  });
});

// Every real thing and the shape it is, written out by hand.
const FLAT_THINGS: Readonly<Record<string, string>> = {
  plate: 'circle',
  coin: 'circle',
  wheel: 'circle',
  'wall-clock': 'circle',
  book: 'rectangle',
  door: 'rectangle',
  phone: 'rectangle',
  board: 'rectangle',
  envelope: 'rectangle',
  handkerchief: 'square',
  'sticky-note': 'square',
  'floor-tile': 'square',
  'rice-cake': 'square',
  flag: 'triangle',
  roof: 'triangle',
  'road-sign': 'triangle',
  tent: 'triangle',
};
const SOLID_THINGS: Readonly<Record<string, string>> = {
  dice: 'cube',
  gift: 'cube',
  crate: 'cube',
  ice: 'cube',
  'toy-block': 'cube',
  'sugar-lump': 'cube',
  brick: 'box',
  fridge: 'box',
  suitcase: 'box',
  wardrobe: 'box',
  eraser: 'box',
  'pencil-box': 'box',
  'milk-carton': 'box',
  dictionary: 'box',
  ball: 'ball',
  marble: 'ball',
  orange: 'ball',
  can: 'can',
  'paper-roll': 'can',
  candle: 'can',
  'party-hat': 'hat',
};

/** The outline a thing is drawn with: its first body, and how many sides that outline has. */
function outlineOf(element: FakeSvgElement): { tag: string; width: number; height: number } {
  const body = element.byClass('g1-flat-shape__body')[0] as FakeSvgElement;
  if (body.tag === 'circle' || body.tag === 'ellipse') {
    const rx = Number(body.getAttribute(body.tag === 'circle' ? 'r' : 'rx'));
    const ry = Number(body.getAttribute(body.tag === 'circle' ? 'r' : 'ry'));
    return { tag: body.tag, width: rx * 2, height: ry * 2 };
  }
  if (body.tag === 'rect')
    return {
      tag: body.tag,
      width: Number(body.getAttribute('width')),
      height: Number(body.getAttribute('height')),
    };
  const points = (body.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(',').map(Number));
  const xs = points.map((one) => one[0] as number);
  const ys = points.map((one) => one[1] as number);
  return {
    tag: `${body.tag}-${points.length}`,
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

describe('real things are the shape they are said to be', () => {
  it('every flat thing is drawn with its own outline', () => {
    for (const [thing, shape] of Object.entries(FLAT_THINGS)) {
      stubDocument();
      const { element } = drawShapeObject({ kind: 'g1-shape-object', object: thing });
      const outline = outlineOf(fake(element));
      const drawn =
        outline.tag === 'circle'
          ? 'circle'
          : outline.tag === 'polygon-3'
            ? 'triangle'
            : outline.width === outline.height
              ? 'square'
              : 'rectangle';
      expect(drawn, thing).toBe(shape);
    }
  });

  it("a solid thing's button and picture draw that thing, front face true", () => {
    for (const [thing, solid] of Object.entries(SOLID_THINGS)) {
      stubDocument();
      const own = signature(fake(drawSolidThing(thing)));
      const button = fake(shapeInAButton(`object-${thing}`));
      expect(signature(button.children[0] as FakeSvgElement), `${thing} button`).toBe(own);
      const { element } = drawSolidObject({ kind: 'g1-solid-object', object: thing });
      const drawn = fake(element).children.find((one) => one.tag === 'g') as FakeSvgElement;
      // The large picture may set the thing down in its frame; its drawing is the thing's own.
      const inside = drawn.all().map(signature);
      expect(inside, `${thing} picture`).toContain(own);
      if (solid === 'cube' || solid === 'box') {
        // The front face is the rect of the drawing: square for a cube, plainly not for a cuboid.
        const front = fake(drawSolidThing(thing))
          .all()
          .filter((one) => one.tag === 'rect')
          .map((one) => ({
            width: Number(one.getAttribute('width')),
            height: Number(one.getAttribute('height')),
          }))
          .sort((a, b) => b.width * b.height - a.width * a.height)[0] as {
          width: number;
          height: number;
        };
        const ratio = Math.max(front.width, front.height) / Math.min(front.width, front.height);
        if (solid === 'cube') expect(ratio, `${thing} front`).toBe(1);
        else expect(ratio, `${thing} front`).toBeGreaterThanOrEqual(1.25);
      }
    }
  });
});
