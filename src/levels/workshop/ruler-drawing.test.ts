// The shared ruler drawing at the workshop's own size: the board, ticks, numbers and unit the
// grade-3 ruler has always shown, and centimetre marks only when it is asked for those.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawRulerBoard } from './ruler-drawing';

class Node {
  textContent = '';
  readonly children: Node[] = [];
  private readonly attrs = new Map<string, string>();
  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  append(...nodes: Node[]): void {
    this.children.push(...nodes);
  }
}

beforeEach(() => {
  vi.stubGlobal('document', { createElementNS: (_ns: string, tag: string) => new Node(tag) });
});
afterEach(() => vi.unstubAllGlobals());

const workshop = (cmOnly: boolean) =>
  drawRulerBoard({
    maxCm: 10,
    zeroX: 18,
    top: 40,
    mmPx: 3.2,
    boardX: 4,
    boardWidth: 382 - 8,
    boardHeight: 46,
    cmOnly,
    cmTick: 20,
    numberY: 70,
    unitX: 382 - 18,
    classes: {
      board: 'ws-ruler',
      ticks: 'ws-ticks',
      number: 'ws-label ws-label--ruler ws-ruler-cm',
      unit: 'ws-label ws-label--small ws-ruler-unit',
    },
  }) as unknown as Node[];

describe('the shared ruler drawing', () => {
  it('draws the workshop ruler as it always stood', () => {
    const parts = workshop(false);
    expect(parts.map((p) => p.tag)).toEqual([
      'rect',
      'path',
      ...Array.from({ length: 12 }, () => 'text'),
    ]);
    const [board, ticks, ...labels] = parts;
    expect([
      board?.getAttribute('x'),
      board?.getAttribute('y'),
      board?.getAttribute('width'),
      board?.getAttribute('height'),
      board?.getAttribute('class'),
    ]).toEqual(['4', '40', '374', '46', 'ws-ruler']);
    // A tick every millimetre: 101 of them, the centimetre ones longest.
    const d = ticks?.getAttribute('d') ?? '';
    expect(d.match(/M/g)?.length).toBe(101);
    expect(d.startsWith('M18,40v20M21.2,40v9')).toBe(true);
    expect(d).toContain('M34,40v14');
    expect(labels.map((l) => l.textContent)).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      'cm',
    ]);
    expect(labels[0]?.getAttribute('x')).toBe('18');
    expect(labels[10]?.getAttribute('x')).toBe('338');
    expect(labels[0]?.getAttribute('class')).toBe('ws-label ws-label--ruler ws-ruler-cm');
    expect(labels[11]?.getAttribute('class')).toBe('ws-label ws-label--small ws-ruler-unit');
  });

  it('draws centimetre marks only when asked', () => {
    const [, ticks] = workshop(true);
    const d = ticks?.getAttribute('d') ?? '';
    expect(d.match(/M/g)?.length).toBe(11);
    expect(d).toBe(Array.from({ length: 11 }, (_, cm) => `M${18 + cm * 32},40v20`).join(''));
  });
});
