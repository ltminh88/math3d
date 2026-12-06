// Bag scene (R328 B5): the picture must match the story — a pencil story shows
// pencils, a marble story shows marbles. Runs in node with a stubbed document
// (the same pattern as the data-table scene test).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BagScene } from '../../../data/data-scene-types';
import { sceneRenderer } from './tally-bag-dice-scene-svg';

class FakeSvgElement {
  readonly children: FakeSvgElement[] = [];
  textContent = '';
  private readonly attrs = new Map<string, string>();

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }

  attr(name: string): string | undefined {
    return this.attrs.get(name);
  }

  append(...nodes: FakeSvgElement[]): void {
    this.children.push(...nodes);
  }

  get classList(): { add: (name: string) => void } {
    return { add: () => {} };
  }

  /** Every descendant with this tag (and optional class). */
  findAll(tag: string, cls?: string): FakeSvgElement[] {
    const self =
      this.tag === tag && (cls === undefined || this.attr('class') === cls) ? [this] : [];
    return [...self, ...this.children.flatMap((c) => c.findAll(tag, cls))];
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

function render(scene: BagScene): FakeSvgElement {
  vi.stubGlobal('document', {
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
  return sceneRenderer.render(scene as never) as unknown as FakeSvgElement;
}

describe('bag scene', () => {
  it('a pencil scene draws pencils, not marbles', () => {
    const svg = render({
      kind: 'bag',
      items: [
        { colour: 'red', count: 2 },
        { colour: 'blue', count: 1 },
      ],
      pick: 1,
      contents: 'pencil',
      minUnitPx: 28,
    });
    expect(svg.attr('aria-label')).toBe('Túi bút chì màu');
    expect(svg.findAll('rect', 'ds-pencil')).toHaveLength(3);
    expect(svg.findAll('polygon', 'ds-pencil-tip')).toHaveLength(3);
    expect(svg.findAll('circle')).toHaveLength(0);
    expect(svg.findAll('rect', 'ds-pencil')[0]?.attr('fill')).toBe('#e05d44');
  });

  it('a marble scene still draws marbles', () => {
    const svg = render({
      kind: 'bag',
      items: [{ colour: 'green', count: 2 }],
      pick: 1,
      contents: 'marble',
      minUnitPx: 28,
    });
    expect(svg.attr('aria-label')).toBe('Túi bi');
    expect(svg.findAll('circle', 'ds-marble')).toHaveLength(2);
    expect(svg.findAll('rect', 'ds-pencil')).toHaveLength(0);
  });

  it('a scene without contents defaults to marbles', () => {
    const svg = render({
      kind: 'bag',
      items: [{ colour: 'yellow', count: 1 }],
      pick: 1,
      minUnitPx: 28,
    });
    expect(svg.attr('aria-label')).toBe('Túi bi');
    expect(svg.findAll('circle', 'ds-marble')).toHaveLength(1);
  });
});
