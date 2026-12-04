// Math plan Phase 11 pictures, in node with a stubbed document: cylinder and sphere among the
// solids, a lettered figure (letters, marked points, a diagonal; no stray figure letter) and a
// circle in its square. Legacy scenes draw exactly the nodes they drew before.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoScene } from '../../../geometry/geo-scene-types';
import { sceneRenderer as shapes } from './geometry-angles-shapes-scene-svg';
import { sceneRenderer as circles } from './geometry-segment-circle-scene-svg';
import { sceneRenderer as solids } from './geometry-solids-scene-svg';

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
  all(): FakeSvgElement[] {
    return [this, ...this.children.flatMap((c) => c.all())];
  }
  texts(): string[] {
    return this.all()
      .filter((n) => n.tag === 'text')
      .map((n) => n.textContent);
  }
  count(tag: string, cls?: string): number {
    return this.all().filter((n) => n.tag === tag && (!cls || n.attr('class') === cls)).length;
  }
}

beforeEach(() => {
  vi.stubGlobal('document', {
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
});
afterEach(() => vi.unstubAllGlobals());

const draw = (r: { render: (s: GeoScene) => unknown }, s: unknown) =>
  r.render({ ...(s as object), minUnitPx: 24 } as GeoScene) as unknown as FakeSvgElement;

describe('Math Phase 11 scenes', () => {
  it('draws a cylinder and a sphere without edge lengths; cube and box keep theirs', () => {
    const svg = draw(solids, {
      kind: 'solids',
      solids: [
        { label: 'A', dims: [4, 7], solid: 'cylinder' },
        { label: 'B', dims: [5], solid: 'sphere' },
        { label: 'C', dims: [3, 3, 3], solid: 'cube' },
        { label: 'D', dims: [2, 5, 8], solid: 'box' },
      ],
    });
    expect(svg.count('ellipse', 'ds-solid-top')).toBe(1);
    expect(svg.count('circle', 'ds-solid-front')).toBe(1);
    expect(svg.count('path', 'ds-solid-equator')).toBe(2);
    expect(svg.count('rect', 'ds-solid-front')).toBe(2);
    const cm = svg.texts().filter((t) => t.endsWith(' cm'));
    expect(cm.sort()).toEqual(['2 cm', '3 cm', '3 cm', '3 cm', '5 cm', '8 cm']);
    expect(
      svg
        .texts()
        .filter((t) => t.length === 1)
        .sort(),
    ).toEqual(['A', 'B', 'C', 'D']);
  });

  it('a legacy solid (no kind) is still a box with three edge labels', () => {
    const svg = draw(solids, { kind: 'solids', solids: [{ label: 'A', dims: [4, 4, 4] }] });
    expect(svg.count('rect', 'ds-solid-front')).toBe(1);
    expect(svg.count('polygon')).toBe(2);
    expect(svg.texts()).toEqual(['4 cm', '4 cm', '4 cm', 'A']);
  });

  it('a lettered figure shows its vertex letters, marked points and diagonal, no figure letter', () => {
    const svg = draw(shapes, {
      kind: 'shapes',
      shapes: [
        {
          label: 'A',
          rotationDeg: 0,
          vertices: [
            [0, 0],
            [6, 0],
            [6, 4],
            [0, 4],
          ],
          vertexLabels: ['M', 'N', 'P', 'Q'],
          marks: [{ label: 'I', at: [3, 0] }],
          chords: [
            [
              [0, 0],
              [6, 4],
            ],
          ],
        },
      ],
    });
    expect(svg.texts().sort()).toEqual(['I', 'M', 'N', 'P', 'Q']);
    expect(svg.count('polygon', 'ds-shape')).toBe(1);
    expect(svg.count('line', 'ds-line')).toBe(1);
    expect(svg.count('circle', 'ds-point')).toBe(5);
    expect(svg.attr('viewBox')).toBe('0 0 320 260');
  });

  it('a circle in a square draws the square and its corner letters', () => {
    const svg = draw(circles, {
      kind: 'circle',
      radius: 6,
      points: [
        { label: 'O', angleDeg: null },
        { label: 'M', angleDeg: 180 },
        { label: 'N', angleDeg: 0 },
      ],
      segments: [['M', 'N']],
      square: ['A', 'B', 'C', 'D'],
    });
    expect(svg.count('rect', 'ds-shape')).toBe(1);
    expect(svg.texts().sort()).toEqual(['A', 'B', 'C', 'D', 'M', 'N', 'O']);
    const rect = svg.all().find((n) => n.tag === 'rect');
    const circle = svg.all().find((n) => n.tag === 'circle' && n.attr('class') === 'ds-circle');
    expect(Number(rect?.attr('width'))).toBe(2 * Number(circle?.attr('r')));
  });

  it('a plain circle draws no square', () => {
    const svg = draw(circles, {
      kind: 'circle',
      radius: 6,
      points: [{ label: 'O', angleDeg: null }],
      segments: [],
    });
    expect(svg.count('rect')).toBe(0);
    expect(svg.texts()).toEqual(['O']);
  });
});
