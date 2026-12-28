// The pictures of block 2, read back from the svg: exactly the things that go
// stand marked from the start and fade on the third hint or after answering,
// the second group holds exactly its number and the groups drift together,
// and the ten-frame holds exactly its count, filled from the left, top row
// first. Runs in node with a stubbed document.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawTakeAway } from './take-away-picture';
import { drawTenFrame } from './ten-frame-picture';
import { drawTwoGroups } from './two-groups-picture';

class FakeSvgElement {
  readonly children: FakeSvgElement[] = [];
  textContent = '';
  readonly style = {
    properties: new Map<string, string>(),
    setProperty(name: string, value: string): void {
      this.properties.set(name, value);
    },
  };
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

describe('things taken away', () => {
  it('marks exactly the taken ones from the start, faded at hint 3', () => {
    stubDocument();
    const picture = drawTakeAway({ kind: 'g1-take-away', thing: 'fish', count: 7, taken: 3 });
    const root = drawn(picture.element);
    expect(root.byClass('g1-thing')).toHaveLength(7);
    expect(root.byClass('g1-thing--leaving')).toHaveLength(3);
    expect(root.byClass('g1-thing--gone')).toHaveLength(0);
    picture.hint?.(3);
    expect(root.byClass('g1-thing--gone')).toHaveLength(3);
  });

  it('fades exactly the taken ones after answering', () => {
    stubDocument();
    const picture = drawTakeAway({ kind: 'g1-take-away', thing: 'apple', count: 5, taken: 5 });
    const root = drawn(picture.element);
    expect(root.byClass('g1-thing--leaving')).toHaveLength(5);
    picture.after?.(1);
    expect(root.byClass('g1-thing--gone')).toHaveLength(5);
  });
});

describe('two groups joining', () => {
  const groupsOf = (root: FakeSvgElement): FakeSvgElement[] => root.byClass('g1-group');
  const thingsIn = (group: FakeSvgElement | undefined): number =>
    group?.byClass('g1-thing').length ?? -1;

  it('holds exactly the second group and drifts together at hint 3', () => {
    stubDocument();
    const picture = drawTwoGroups({
      kind: 'g1-two-groups',
      thing: 'butterfly',
      first: 3,
      second: 4,
      mode: 'join',
    });
    const root = drawn(picture.element);
    const groups = groupsOf(root);
    expect(groups).toHaveLength(2);
    expect(thingsIn(groups[0])).toBe(3);
    expect(thingsIn(groups[1])).toBe(4);
    expect(groups[0]?.style.properties.get('transform')).toBeUndefined();
    picture.hint?.(3);
    expect(groups[0]?.style.properties.get('transform')).toBe('translateX(32px)');
    expect(groups[1]?.style.properties.get('transform')).toBe('translateX(-32px)');
  });

  it('drifts together after answering', () => {
    stubDocument();
    const picture = drawTwoGroups({
      kind: 'g1-two-groups',
      thing: 'bee',
      first: 2,
      second: 6,
      mode: 'join',
    });
    const groups = groupsOf(drawn(picture.element));
    expect(thingsIn(groups[1])).toBe(6);
    picture.after?.(1);
    expect(groups[0]?.style.properties.get('transform')).toBe('translateX(32px)');
    expect(groups[1]?.style.properties.get('transform')).toBe('translateX(-32px)');
  });
});

describe('the ten-frame', () => {
  it('holds exactly its count, filled from the left, top row first', () => {
    stubDocument();
    const root = drawn(drawTenFrame({ kind: 'g1-ten-frame', thing: 'apple', count: 7 }).element);
    const grounds = root.byClass('g1-thing__ground');
    expect(grounds).toHaveLength(7);
    expect(root.byClass('g1-frame-cell--empty')).toHaveLength(3);
    const spots = grounds.map((ground) => ({
      x: Number(ground.getAttribute('x')),
      y: Number(ground.getAttribute('y')),
    }));
    const topRow = spots.filter((spot) => spot.y === spots[0]?.y);
    const bottomRow = spots.filter((spot) => spot.y !== spots[0]?.y);
    expect(topRow).toHaveLength(5);
    expect(bottomRow).toHaveLength(2);
    // The first row filled is the upper one: its y is the smaller.
    expect(topRow[0]?.y).toBeLessThan(bottomRow[0]?.y ?? Number.NaN);
    for (const row of [topRow, bottomRow])
      expect(row.map((spot) => spot.x)).toEqual(
        [...row.map((spot) => spot.x)].sort((a, b) => a - b),
      );
    expect(bottomRow[0]?.x).toBe(topRow[0]?.x);
    expect(bottomRow[1]?.x).toBe(topRow[1]?.x);
  });

  it('holds nothing when the count is nought, and ten when it is ten', () => {
    stubDocument();
    const empty = drawn(drawTenFrame({ kind: 'g1-ten-frame', thing: 'star', count: 0 }).element);
    expect(empty.byClass('g1-thing')).toHaveLength(0);
    expect(empty.byClass('g1-frame-cell--empty')).toHaveLength(10);
    const full = drawn(drawTenFrame({ kind: 'g1-ten-frame', thing: 'star', count: 10 }).element);
    expect(full.byClass('g1-thing')).toHaveLength(10);
    expect(full.byClass('g1-frame-cell--empty')).toHaveLength(0);
  });
});
