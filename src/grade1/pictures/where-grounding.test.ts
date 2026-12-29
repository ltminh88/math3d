// Nothing in a place picture floats: the lowest drawn point of every thing and mark, half its
// ink included, touches the surface it stands on — the top edge of the ground line, or the top
// of the mark it stands on — within one unit of the 420 by 300 frame. A butterfly is flying and
// a bird in a tree sits in the leaves, so those two are excused. Runs in node, stubbed document.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANDMARKS, ON, UNDER, WHERE_THINGS } from '../shapes-and-place/where-table';
import { drawPlaceMark } from './place-things-drawing';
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
    toggle: () => void;
    contains: (n: string) => boolean;
  } {
    return {
      add: (name) => this.classes.add(name),
      toggle: () => {},
      contains: (name) => this.classes.has(name),
    };
  }
  all(): FakeSvgElement[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
}

afterEach(() => vi.unstubAllGlobals());
function stubDocument(): void {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeSvgElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
}

/** The lowest y a path reaches, curves sampled; commands here are only M, L, Q and Z. */
function pathLowest(d: string): number {
  const tokens = d.match(/[MLQZ]|-?\d+(?:\.\d+)?/g) ?? [];
  let lowest = -Infinity;
  let y = 0;
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === 'M' || command === 'L') {
      num();
      y = num();
      lowest = Math.max(lowest, y);
    } else if (command === 'Q') {
      const cx = num();
      const cy = num();
      const ex = num();
      const ey = num();
      for (let t = 0; t <= 1.001; t += 0.05) {
        const at = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey;
        lowest = Math.max(lowest, at);
      }
      void ex;
      y = ey;
      void cx;
    }
  }
  return lowest;
}

/** The lowest drawn point under an element, half the ink included, in scene units. */
function lowest(element: FakeSvgElement, dy = 0, scale = 1): number {
  const transform = element.getAttribute('transform') ?? '';
  const move = /translate\((-?[\d.]+)[ ,](-?[\d.]+)\)/.exec(transform);
  const shrink = /scale\((-?[\d.]+)(?:[ ,](-?[\d.]+))?\)/.exec(transform);
  const nextDy = dy + scale * (move ? Number(move[2]) : 0);
  const nextScale = scale * Math.abs(Number(shrink?.[2] ?? shrink?.[1] ?? 1));
  const ink = element.getAttribute('class')?.includes('g1-solid__shade') ? 0 : 2.5 * nextScale;
  const at = (value: number) => nextDy + value * nextScale + ink;
  const own = ((): number => {
    const get = (name: string) => Number(element.getAttribute(name) ?? 0);
    switch (element.tag) {
      case 'circle':
      case 'ellipse':
        return at(get('cy') + get(element.tag === 'circle' ? 'r' : 'ry'));
      case 'rect':
        return at(get('y') + get('height'));
      case 'polygon':
        return at(
          Math.max(
            ...(element.getAttribute('points') ?? '')
              .trim()
              .split(/\s+/)
              .map((pair) => Number(pair.split(',')[1])),
          ),
        );
      case 'path':
        return at(pathLowest(element.getAttribute('d') ?? ''));
      default:
        return -Infinity;
    }
  })();
  return Math.max(own, ...element.children.map((child) => lowest(child, nextDy, nextScale)));
}

const GROUND_TOP = 270; // the ground line is centred on 272 and 4 wide
// The standing surface of each mark in the scene: a stool's seat, a table's top, a bed's
// mattress, a crate's lid where a thing's feet rest on it.
const TOP_OF: Readonly<Record<string, number>> = {
  stool: 165.4,
  table: 155,
  bed: 186.2,
  crate: 141.7,
};

function groups(scene: Parameters<typeof drawWhere>[0]): FakeSvgElement[] {
  stubDocument();
  const { element } = drawWhere(scene);
  return (element as unknown as FakeSvgElement).children.filter((one) => one.tag === 'g');
}

const touches = (where: string, element: FakeSvgElement, surface: number) =>
  expect(Math.abs(lowest(element) - surface), where).toBeLessThanOrEqual(1);

describe('things and marks stand on their surface', () => {
  it('every thing on the ground, between and beside a mark', () => {
    for (const thing of WHERE_THINGS) {
      if (thing === 'butterfly') continue; // it is flying
      const [left, middle, right] = groups({
        kind: 'g1-where',
        layout: 'between',
        mark: '',
        a: thing,
        b: thing,
        c: thing,
      }) as [FakeSvgElement, FakeSvgElement, FakeSvgElement];
      touches(`${thing} left`, left, GROUND_TOP);
      touches(`${thing} middle`, middle, GROUND_TOP);
      touches(`${thing} right`, right, GROUND_TOP);
      for (const mark of LANDMARKS) {
        const [, sideA, sideB] = groups({
          kind: 'g1-where',
          layout: 'side',
          mark,
          a: thing,
          b: thing,
          c: '',
        }) as [FakeSvgElement, FakeSvgElement, FakeSvgElement];
        touches(`${thing} beside ${mark}`, sideA, GROUND_TOP);
        touches(`${thing} other side of ${mark}`, sideB, GROUND_TOP);
      }
    }
  });

  it('every mark on the ground, and a facing mark both ways', () => {
    for (const mark of LANDMARKS) {
      const [drawn] = groups({
        kind: 'g1-where',
        layout: 'side',
        mark,
        a: 'cat',
        b: 'dog',
        c: '',
      }) as [FakeSvgElement];
      touches(`mark ${mark}`, drawn, GROUND_TOP);
    }
    for (const mark of ['person', 'lorry'])
      for (const direction of [1, -1]) {
        const [, drawn] = groups({
          kind: 'g1-where',
          layout: 'front',
          mark,
          a: 'ball',
          b: 'apple',
          c: '',
          direction,
        }) as [FakeSvgElement, FakeSvgElement];
        touches(`mark ${mark} facing ${direction}`, drawn, GROUND_TOP);
      }
  });

  it('every thing on and under every mark the table allows', () => {
    for (const thing of WHERE_THINGS) {
      if (thing === 'butterfly') continue;
      for (const mark of ON[thing] ?? []) {
        if (mark === 'tree') continue; // in the leaves
        const [, , , on] = groups({
          kind: 'g1-where',
          layout: 'side',
          mark,
          a: 'cat',
          b: 'dog',
          c: thing,
        }) as [FakeSvgElement, FakeSvgElement, FakeSvgElement, FakeSvgElement];
        touches(`${thing} on ${mark}`, on, TOP_OF[mark] as number);
      }
      for (const mark of UNDER[thing] ?? []) {
        const [, under] = groups({
          kind: 'g1-where',
          layout: 'above',
          mark,
          a: 'cat',
          b: thing,
          c: '',
        }) as [FakeSvgElement, FakeSvgElement];
        touches(`${thing} under ${mark}`, under, GROUND_TOP);
      }
    }
  });

  it('the child shows an eye and hair on the side the face points to', () => {
    stubDocument();
    const person = drawPlaceMark('person') as unknown as FakeSvgElement;
    const head = person.all().find((one) => one.tag === 'circle');
    const eye = person
      .all()
      .find((one) => one.tag === 'circle' && one.getAttribute('fill') === '#333333');
    expect(head).toBeDefined();
    expect(eye).toBeDefined();
    // Facing right: the eye stands in front of the head's centre, inside the head.
    expect(Number(eye?.getAttribute('cx'))).toBeGreaterThan(Number(head?.getAttribute('cx')));
    expect(Number(eye?.getAttribute('cx'))).toBeLessThan(
      Number(head?.getAttribute('cx')) + Number(head?.getAttribute('r')),
    );
    expect(person.all().some((one) => one.getAttribute('fill') === '#6b4226')).toBe(true);
  });

  it('the brick and suitcase marks stay inside the front face, straps even', () => {
    stubDocument();
    // Front faces: brick x 6..98, y 43.6..87.6; suitcase x 9..97, y 36.9..92.9, centre 53.
    const brick = drawSolidThing('brick') as unknown as FakeSvgElement;
    for (const path of brick.all().filter((one) => one.tag === 'path'))
      expect(pathLowest(path.getAttribute('d') ?? ''), 'brick mark').toBeLessThanOrEqual(87.6);
    const suitcase = drawSolidThing('suitcase') as unknown as FakeSvgElement;
    const straps = suitcase
      .all()
      .filter((one) => one.tag === 'path')
      .flatMap((one) => [...(one.getAttribute('d') ?? '').matchAll(/M(\d+) (\d+) L(\d+) (\d+)/g)])
      .filter((one) => one[1] === one[3] && Number(one[4]) - Number(one[2]) > 30)
      .map((one) => ({ x: Number(one[1]), top: Number(one[2]), bottom: Number(one[4]) }));
    expect(straps).toHaveLength(2);
    for (const strap of straps) {
      expect(strap.top).toBeGreaterThanOrEqual(36.9);
      expect(strap.bottom).toBeLessThanOrEqual(92.9);
    }
    expect(((straps[0]?.x ?? 0) + (straps[1]?.x ?? 0)) / 2).toBe(53);
  });
});
