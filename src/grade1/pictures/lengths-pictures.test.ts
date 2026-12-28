// The length pictures as they are drawn: where the left ends stand, how far each right end
// reaches, which letters stand beside them, and what a hint adds.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { drawLengthsCompare } from './lengths-compare-picture';
import { drawRulerMeasure } from './ruler-measure-picture';

class Node {
  textContent = '';
  readonly style: Record<string, string> = {};
  readonly children: Node[] = [];
  private readonly attrs = new Map<string, string>();
  private readonly classes = new Set<string>();

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
    if (name === 'class') for (const part of value.split(' ')) this.classes.add(part);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  readonly classList = {
    add: (...names: string[]) => {
      for (const name of names) this.classes.add(name);
    },
    contains: (name: string) => this.classes.has(name),
  };
  append(...nodes: Node[]): void {
    this.children.push(...nodes);
  }
  all(): Node[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
  byClass(name: string): Node[] {
    return this.all().filter((node) => node.classList.contains(name));
  }
}

beforeEach(() => {
  vi.stubGlobal('document', { createElementNS: (_ns: string, tag: string) => new Node(tag) });
});
afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

const num = (node: Node, name: string): number => Number(node.getAttribute(name));

describe('things lying level to compare', () => {
  it('stands every left end on one clear line and reaches as far as its length', () => {
    const drawn = drawLengthsCompare({
      kind: 'g1-lengths-compare',
      objects: [
        { thing: 'pencil', length: 12, colour: 0 },
        { thing: 'pencil', length: 8, colour: 1 },
        { thing: 'pencil', length: 12, colour: 2 },
      ],
    });
    const root = drawn.element as unknown as Node;
    const [start] = root.byClass('g1-lengths__start');
    if (!start) throw new Error('no start line');
    expect(num(start, 'x1')).toBe(num(start, 'x2'));
    const objects = root.byClass('g1-length-object');
    expect(objects.map((o) => num(o, 'data-left'))).toEqual([
      num(start, 'x1'),
      num(start, 'x1'),
      num(start, 'x1'),
    ]);
    const reaches = objects.map((o) => num(o, 'data-right') - num(o, 'data-left'));
    expect(reaches[0]).toBe(reaches[2]);
    expect((reaches[0] as number) / (reaches[1] as number)).toBeCloseTo(12 / 8, 6);
    // One centimetre is 24 picture units, so a centimetre apart stays over 12 px small.
    expect((reaches[0] as number) - (reaches[1] as number)).toBe(4 * 24);
    expect(root.byClass('g1-lengths__letter').map((n) => n.textContent)).toEqual(['A', 'B', 'C']);
    // A real pencil, in parts, and no emoji anywhere in the picture.
    expect(objects[0]?.children.length).toBeGreaterThan(3);
    expect(
      root
        .all()
        .map((n) => n.textContent)
        .join(''),
    ).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('letters same-kind things only, and marks every right end alike from the third hint', () => {
    const drawn = drawLengthsCompare({
      kind: 'g1-lengths-compare',
      objects: [
        { thing: 'eraser', length: 4, colour: 0, build: 'thick' },
        { thing: 'ribbon', length: 11, colour: 0, build: 'thin' },
      ],
    });
    const root = drawn.element as unknown as Node;
    expect(root.byClass('g1-lengths__letter')).toEqual([]);
    const [short, long] = root.byClass('g1-length-object');
    if (!short || !long) throw new Error('no objects');
    expect(num(short, 'data-height')).toBeGreaterThan(num(long, 'data-height'));
    expect(num(short, 'data-right')).toBeLessThan(num(long, 'data-right'));
    const ends = root.byClass('g1-lengths__end');
    expect(ends.map((n) => num(n, 'x1'))).toEqual([
      num(short, 'data-right'),
      num(long, 'data-right'),
    ]);
    drawn.hint?.(1);
    expect(root.classList.contains('g1-lengths--look')).toBe(false);
    drawn.hint?.(2);
    expect(root.classList.contains('g1-lengths--look')).toBe(true);
    expect(root.classList.contains('g1-lengths--plan')).toBe(false);
    drawn.hint?.(3);
    expect(root.classList.contains('g1-lengths--plan')).toBe(true);
  });
});

describe('a thing lying on a ruler', () => {
  it('stands its left end at 0 and its right end on the whole mark of its length', () => {
    const drawn = drawRulerMeasure({
      kind: 'g1-measure-cm',
      objects: [{ thing: 'pencil', length: 7, colour: 1 }],
    });
    const root = drawn.element as unknown as Node;
    const [object] = root.byClass('g1-length-object');
    const numbers = root.byClass('g1-ruler__number');
    if (!object) throw new Error('no object');
    expect(numbers.map((n) => n.textContent)).toEqual(
      Array.from({ length: 16 }, (_, cm) => String(cm)),
    );
    expect(root.byClass('g1-ruler__unit').map((n) => n.textContent)).toEqual(['cm']);
    const zero = num(numbers[0] as Node, 'x');
    const seven = num(numbers[7] as Node, 'x');
    const fifteen = num(numbers[15] as Node, 'x');
    expect(num(object, 'data-left')).toBe(zero);
    expect(num(object, 'data-right')).toBe(seven);
    // Fifteen centimetres of ruler, a centimetre 24 picture units wide.
    expect(fifteen - zero).toBe(15 * 24);
    // Centimetre marks only: sixteen ticks, no millimetre ticks between them.
    const [ticks] = root.byClass('g1-ruler__ticks');
    expect(ticks?.getAttribute('d')?.match(/M/g)?.length).toBe(16);
    // A real pencil in parts, never the plain bar of the workshop board.
    expect(object.children.length).toBeGreaterThan(3);
    expect(root.byClass('ws-object')).toEqual([]);
    // No guide line from the end of the thing down to its mark.
    expect(root.all().filter((n) => n.tag === 'line')).toEqual([]);
  });

  it('gives two things a ruler each, and no hint marks anything', () => {
    const drawn = drawRulerMeasure({
      kind: 'g1-measure-cm',
      objects: [
        { thing: 'pencil', length: 12, colour: 0 },
        { thing: 'eraser', length: 4, colour: 2 },
      ],
    });
    const root = drawn.element as unknown as Node;
    expect(root.byClass('g1-ruler__board').length).toBe(2);
    expect(root.byClass('g1-ruler__number').length).toBe(32);
    const objects = root.byClass('g1-length-object');
    expect(objects.map((o) => o.getAttribute('data-thing'))).toEqual(['pencil', 'eraser']);
    for (const object of objects) expect(num(object, 'data-left')).toBe(26);
    expect(drawn.hint).toBeUndefined();
    expect(root.all().filter((n) => n.tag === 'line')).toEqual([]);
  });
});
