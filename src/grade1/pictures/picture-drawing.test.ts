// The drawings themselves, read back from the svg: the numbers in a piece of the
// hundred chart (down a row is ten more, the walk band waits for the third hint),
// the number on its card, how many pair lines join two rows, and the cloth standing
// clear of the drawing's right edge. Runs in node with a stubbed document.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawHundredChart } from './hundred-chart';
import { drawNumberCard } from './number-card';
import { drawTwoGroups } from './two-groups-picture';
import { drawTwoRows, pairLineEnds } from './two-rows-picture';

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
    add: (name: string) => void;
    toggle: (name: string, force?: boolean) => void;
    contains: (name: string) => boolean;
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

  /** Every element under this one, itself first. */
  all(): FakeSvgElement[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }

  byClass(name: string): FakeSvgElement[] {
    return this.all().filter((one) => one.classes.has(name));
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubDocument(): void {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeSvgElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
}

const drawn = (element: unknown): FakeSvgElement => element as FakeSvgElement;

describe('a piece of the hundred chart', () => {
  it('numbers each cell, ten more down a row, and lights the walk on the third hint', () => {
    stubDocument();
    const picture = drawHundredChart({
      kind: 'g1-hundred-chart',
      start: 23,
      rows: 3,
      columns: 5,
      blank: 7,
    });
    const root = drawn(picture.element);
    const cells = root.byClass('g1-chart__number').map((cell) => cell.textContent);
    expect(cells).toEqual([
      '23',
      '24',
      '25',
      '26',
      '27',
      '33',
      '34',
      '?',
      '36',
      '37',
      '43',
      '44',
      '45',
      '46',
      '47',
    ]);
    const walk = root.byClass('g1-chart__walk')[0];
    expect(walk?.getAttribute('visibility')).toBe('hidden');
    picture.hint?.(2);
    expect(walk?.getAttribute('visibility')).toBe('hidden');
    picture.hint?.(3);
    expect(walk?.getAttribute('visibility')).toBe('visible');
  });
});

describe('a number card', () => {
  it('shows the number it was given', () => {
    stubDocument();
    const picture = drawNumberCard({ kind: 'g1-number-card', n: 34 });
    expect(drawn(picture.element).byClass('g1-number-card__number')[0]?.textContent).toBe('34');
  });
});

describe('two rows to compare', () => {
  it('joins every pair with a line, no pair left without one', () => {
    stubDocument();
    const picture = drawTwoRows({
      kind: 'g1-two-rows',
      thing: 'bee',
      top: 4,
      bottom: 4,
      sparse: 'top',
    });
    const root = drawn(picture.element);
    expect(root.byClass('g1-pair-line')).toHaveLength(0);
    picture.hint?.(3);
    const lines = root.byClass('g1-pair-line');
    expect(lines).toHaveLength(4);
    for (const [column, line] of lines.entries()) {
      const ends = pairLineEnds(column, 'top');
      expect(Number(line.getAttribute('x1'))).toBe(ends.x1);
      expect(Number(line.getAttribute('x2'))).toBe(ends.x2);
    }
  });
});

describe('a group under a cloth', () => {
  it('keeps the cloth clear of the right edge, border and all', () => {
    stubDocument();
    const picture = drawTwoGroups({
      kind: 'g1-two-groups',
      thing: 'apple',
      first: 3,
      second: 2,
      mode: 'hidden',
    });
    const root = drawn(picture.element);
    const viewBox = (root.getAttribute('viewBox') ?? '').split(' ').map(Number);
    const cloth = root.byClass('g1-cloth__cloth')[0];
    const clothRight = Number(cloth?.getAttribute('x')) + Number(cloth?.getAttribute('width'));
    // The drawing is 16 wider than the cloth's right edge, inside the viewBox margin.
    expect((viewBox[0] ?? 0) + (viewBox[2] ?? 0) - clothRight).toBeGreaterThanOrEqual(26);
  });
});
