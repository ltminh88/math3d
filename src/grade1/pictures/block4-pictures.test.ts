// The three new pictures of block 4, read back from the svg: two numbers in
// bundles (joining apart, or the part taken away faded inside the first), the
// column sum whose gold band moves to the tens after the ones digit, and the
// bar whose labels are the story's numbers with '?' on the part to find.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawBundlesTwoGroups } from './bundles-two-groups';
import { drawColumnSum } from './column-sum-picture';
import { drawTwoPartBar } from './two-part-bar-picture';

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

  get firstElementChild(): FakeSvgElement | undefined {
    return this.children[0];
  }

  replaceChildren(...nodes: FakeSvgElement[]): void {
    this.children.length = 0;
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
const ofGroup = (root: FakeSvgElement, className: string, group: string): number =>
  root.byClass(className).filter((one) => one.getAttribute('data-group') === group).length;

describe('two numbers in bundles and loose sticks', () => {
  it('draws both numbers joining, each group its own count', () => {
    stubDocument();
    const root = drawn(
      drawBundlesTwoGroups({
        kind: 'g1-bundles',
        tens: 4,
        ones: 2,
        second: { tens: 3, ones: 5, way: 'join' },
      }).element,
    );
    expect(ofGroup(root, 'g1-bundle', 'first')).toBe(4);
    expect(ofGroup(root, 'g1-bundle', 'second')).toBe(3);
    expect(ofGroup(root, 'g1-loose-stick', 'first')).toBe(2);
    expect(ofGroup(root, 'g1-loose-stick', 'second')).toBe(5);
    expect(root.byClass('g1-gone')).toHaveLength(0);
  });

  it('fades exactly the part taken away, inside the first number', () => {
    stubDocument();
    const picture = drawBundlesTwoGroups({
      kind: 'g1-bundles',
      tens: 8,
      ones: 7,
      second: { tens: 5, ones: 5, way: 'gone' },
    });
    const root = drawn(picture.element);
    expect(root.byClass('g1-bundle')).toHaveLength(8);
    expect(root.byClass('g1-loose-stick')).toHaveLength(7);
    expect(ofGroup(root, 'g1-bundle', 'second')).toBe(5);
    expect(ofGroup(root, 'g1-loose-stick', 'second')).toBe(5);
    expect(root.byClass('g1-gone')).toHaveLength(10);
    expect(root.byClass('g1-gone--away')).toHaveLength(0);
    picture.hint?.(3);
    expect(root.byClass('g1-gone--away')).toHaveLength(10);
  });
});

interface Box {
  readonly kind: string;
  readonly group: string;
  readonly x: number;
  readonly y: number;
  readonly right: number;
  readonly bottom: number;
}

/** The ground of every bundle and loose stick, as the child sees them stand. */
const boxesOf = (root: FakeSvgElement): Box[] =>
  [...root.byClass('g1-bundle'), ...root.byClass('g1-loose-stick')].map((thing) => {
    const ground = thing.children[0] as FakeSvgElement;
    const x = Number(ground.getAttribute('x'));
    const y = Number(ground.getAttribute('y'));
    return {
      kind: thing.getAttribute('class') ?? '',
      group: thing.getAttribute('data-group') ?? '',
      x,
      y,
      right: x + Number(ground.getAttribute('width')),
      bottom: y + Number(ground.getAttribute('height')),
    };
  });

describe('the layout of two joining groups', () => {
  it('never overlaps, keeps each group to two rows, and leaves wider air between groups', () => {
    stubDocument();
    const faults: string[] = [];
    // Every pair that can join: the bundles of both numbers together at most
    // nine, and the loose sticks together at most nine.
    for (let firstTens = 0; firstTens <= 9; firstTens++)
      for (let secondTens = 0; secondTens <= 9 - firstTens; secondTens++)
        for (let firstOnes = 0; firstOnes <= 9; firstOnes++)
          for (let secondOnes = 0; secondOnes <= 9 - firstOnes; secondOnes++) {
            const where = `${firstTens}${firstOnes} joining ${secondTens}${secondOnes}`;
            const root = drawn(
              drawBundlesTwoGroups({
                kind: 'g1-bundles',
                tens: firstTens,
                ones: firstOnes,
                second: { tens: secondTens, ones: secondOnes, way: 'join' },
              }).element,
            );
            const boxes = boxesOf(root);
            if (boxes.length !== firstTens + secondTens + firstOnes + secondOnes)
              faults.push(`${where}: ${boxes.length} things drawn`);
            for (let i = 0; i < boxes.length; i++)
              for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i] as Box;
                const b = boxes[j] as Box;
                const overlap = a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
                if (overlap) faults.push(`${where}: things ${i} and ${j} overlap`);
              }
            for (const kind of ['g1-bundle', 'g1-loose-stick']) {
              const ofKind = boxes.filter((box) => box.kind === kind);
              // The air between two neighbours of one group, on one row.
              let within = Number.POSITIVE_INFINITY;
              for (const group of ['first', 'second']) {
                const own = ofKind.filter((box) => box.group === group);
                const rows = new Set(own.map((box) => box.y));
                if (rows.size > 2)
                  faults.push(`${where}: ${kind} of the ${group} group in ${rows.size} rows`);
                // No group spreads into one long row: at most five columns,
                // so a bundle stays a finger wide.
                const columns = new Set(own.map((box) => box.x));
                if (columns.size > 5)
                  faults.push(`${where}: ${kind} of the ${group} group in ${columns.size} columns`);
                for (const a of own)
                  for (const b of own)
                    if (a.y === b.y && b.x > a.x) within = Math.min(within, b.x - a.right);
              }
              const first = ofKind.filter((box) => box.group === 'first');
              const second = ofKind.filter((box) => box.group === 'second');
              if (first.length === 0 || second.length === 0) continue;
              const between =
                Math.min(...second.map((box) => box.x)) -
                Math.max(...first.map((box) => box.right));
              // Where a group stands in one column there is no neighbour to
              // measure: bundles stand 12 apart in a group, loose sticks 8.
              const neighbour = Number.isFinite(within) ? within : kind === 'g1-bundle' ? 12 : 8;
              if (between <= neighbour)
                faults.push(
                  `${where}: air between the ${kind} groups ${between}, neighbours ${neighbour}`,
                );
            }
          }
    expect(faults.slice(0, 20)).toEqual([]);
  });
});

describe('the column sum picture', () => {
  it('moves the gold band to the tens after the ones digit, bundles beside it', () => {
    stubDocument();
    const picture = drawColumnSum({
      kind: 'g1-column-sum',
      op: '+',
      top: 35,
      bottom: 24,
      bundles: true,
    });
    const root = drawn(picture.element);
    const bandX = (): number =>
      Number(root.byClass('ds-highlight')[0]?.getAttribute('x') ?? Number.NaN);
    const onesX = bandX();
    expect(root.byClass('g1-bundle')).toHaveLength(5);
    expect(root.byClass('g1-loose-stick')).toHaveLength(9);
    picture.after?.(1);
    expect(bandX()).toBeLessThan(onesX);
    const texts = root.all().map((one) => one.textContent);
    expect(texts).toContain('9');
    picture.after?.(2);
    expect(root.byClass('ds-highlight')).toHaveLength(0);
  });

  it('stands alone without bundles above the first tier', () => {
    stubDocument();
    const root = drawn(
      drawColumnSum({ kind: 'g1-column-sum', op: '−', top: 47, bottom: 25, bundles: false })
        .element,
    );
    expect(root.byClass('g1-bundle')).toHaveLength(0);
    expect(root.byClass('ds-highlight')).toHaveLength(1);
  });
});

describe('the two-part bar', () => {
  const labels = (root: FakeSvgElement): string[] =>
    root.byClass('g1-bar__label').map((one) => one.textContent);

  it('labels a joining bar with both parts and ? over the whole', () => {
    stubDocument();
    const root = drawn(
      drawTwoPartBar({
        kind: 'g1-two-part-bar',
        mode: 'join',
        first: 14,
        second: 15,
        unknown: 'total',
      }).element,
    );
    expect(labels(root).sort()).toEqual(['14', '15', '?'].sort());
    expect(root.getAttribute('aria-label')).not.toMatch(/\d/);
  });

  it('puts ? on the part to find when a part is taken away', () => {
    stubDocument();
    const root = drawn(
      drawTwoPartBar({
        kind: 'g1-two-part-bar',
        mode: 'take',
        first: 32,
        second: 15,
        unknown: 'first',
      }).element,
    );
    expect(labels(root).sort()).toEqual(['15', '47', '?'].sort());
    expect(root.byClass('g1-bar__part--taken')).toHaveLength(1);
    expect(root.byClass('g1-bar__part--unknown')).toHaveLength(1);
  });

  it('stands two bars left edges together and brackets the difference', () => {
    stubDocument();
    const root = drawn(
      drawTwoPartBar({
        kind: 'g1-two-part-bar',
        mode: 'compare',
        first: 35,
        second: 7,
        unknown: 'difference',
      }).element,
    );
    expect(labels(root).sort()).toEqual(['35', '7', '?'].sort());
    const parts = root.byClass('g1-bar__part');
    expect(parts).toHaveLength(2);
    expect(parts[0]?.getAttribute('x')).toBe(parts[1]?.getAttribute('x'));
    expect(Number(parts[0]?.getAttribute('width'))).toBeGreaterThan(
      Number(parts[1]?.getAttribute('width')),
    );
  });

  /** The bracket line's highest and lowest points, and its number's height. */
  const bracketOf = (root: FakeSvgElement): { top: number; bottom: number; numberY: number } => {
    const path = root.byClass('g1-bar__bracket-line')[0]?.getAttribute('d') ?? '';
    const ys = [...path.matchAll(/V (-?[\d.]+)|M -?[\d.]+ (-?[\d.]+)/g)].map((match) =>
      Number(match[1] ?? match[2]),
    );
    const number = root.byClass('g1-bar__label--bracket')[0];
    return {
      top: Math.min(...ys),
      bottom: Math.max(...ys),
      numberY: Number(number?.getAttribute('y')),
    };
  };
  const barEdges = (root: FakeSvgElement): { top: number; bottom: number }[] =>
    root.byClass('g1-bar__part').map((part) => {
      const y = Number(part.getAttribute('y'));
      return { top: y, bottom: y + Number(part.getAttribute('height')) };
    });

  it('stands the difference bracket under the second bar, its number under it', () => {
    stubDocument();
    for (const [first, second] of [
      [46, 43],
      [43, 46],
      [99, 10],
    ] as const) {
      const root = drawn(
        drawTwoPartBar({
          kind: 'g1-two-part-bar',
          mode: 'compare',
          first,
          second,
          unknown: 'difference',
        }).element,
      );
      const bracket = bracketOf(root);
      const secondBar = barEdges(root)[1] as { top: number; bottom: number };
      expect(bracket.top, `${first} against ${second}`).toBeGreaterThan(secondBar.bottom);
      expect(bracket.numberY, `${first} against ${second}`).toBeGreaterThan(bracket.bottom);
    }
  });

  it('stands the whole bracket over the joined bar, its number over it', () => {
    stubDocument();
    for (const mode of ['join', 'take'] as const) {
      const root = drawn(
        drawTwoPartBar({
          kind: 'g1-two-part-bar',
          mode,
          first: 43,
          second: 26,
          unknown: mode === 'join' ? 'total' : 'first',
        }).element,
      );
      const bracket = bracketOf(root);
      for (const bar of barEdges(root)) expect(bracket.bottom, mode).toBeLessThan(bar.top);
      expect(bracket.numberY, mode).toBeLessThan(bracket.top);
    }
  });
});
