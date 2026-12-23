// Ruler close-up: when a length must be read to the millimetre, each end of
// the object that is not on a whole centimetre gets a zoomed panel of its
// centimetre below the ruler, wide enough to tell one mm tick from the next.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRulerView } from './workshop-ruler-view';

class FakeElement {
  readonly children: FakeElement[] = [];
  textContent = '';
  private readonly attrs = new Map<string, string>();
  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }
  append(...nodes: FakeElement[]): void {
    this.children.push(...nodes);
  }
  get outerHTML(): string {
    const attrs = [...this.attrs.entries()].map(([k, v]) => ` ${k}="${v}"`).join('');
    return `<${this.tag}${attrs}>${this.textContent}${this.children.map((c) => c.outerHTML).join('')}</${this.tag}>`;
  }
}

afterEach(() => vi.unstubAllGlobals());

function render(fromMm: number, toMm: number, tier: 1 | 2, showMmLabels = false): string {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
  });
  const view = createRulerView(
    { kind: 'ruler', maxCm: 10, fromMm, toMm, showMmLabels, minUnitPx: 32 },
    tier,
    'cây bút',
    ((key: string) => key) as never,
  );
  return (view as unknown as FakeElement).outerHTML;
}

const panels = (svg: string) => (svg.match(/ws-closeup"/g) ?? []).length;

describe('ruler close-up panels', () => {
  it('zooms each end that is not on a whole centimetre', () => {
    expect(panels(render(12, 76, 2))).toBe(2);
    expect(panels(render(10, 76, 2))).toBe(1);
    expect(panels(render(10, 70, 2))).toBe(0);
  });

  it('stays away when whole centimetres are read (tier 1)', () => {
    expect(panels(render(12, 76, 1))).toBe(0);
  });

  it('draws the object end inside its panel, edge on its millimetre', () => {
    const svg = render(12, 76, 2);
    const objects = [
      ...svg.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"[^>]*class="ws-object"/g),
    ].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
    // Panel ticks start at x=41, 30 units per mm: the start panel is filled
    // from 2 mm (41+60) to its right edge, the end panel from its left edge
    // to 6 mm (41+180). The first rect is the object on the ruler itself.
    expect(objects.slice(1)).toEqual([
      [101, 341],
      [41, 221],
    ]);
  });

  it('numbers the mm ticks 1-9 only when showMmLabels is set', () => {
    const plain = render(12, 76, 2);
    expect(plain).not.toContain('ws-label--mm');
    const numbered = render(12, 76, 2, true);
    expect((numbered.match(/ws-label--mm/g) ?? []).length).toBe(18);
  });
});
