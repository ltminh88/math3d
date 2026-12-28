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
});
