// Data-table scene (Math plan Phase 8): the times-table slice of the grid-read form
// labels its rows and columns with plain numbers ('n:7' refs), next to the data
// skills' noun and label refs. Runs in node with a stubbed document (the same
// pattern as the number-line scene test).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DataTableScene } from '../../../data/data-scene-types';
import { headerText, sceneRenderer } from './data-table-scene-svg';

class FakeSvgElement {
  readonly children: FakeSvgElement[] = [];
  textContent = '';
  private readonly attrs = new Map<string, string>();

  constructor(readonly tag: string) {}

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }

  append(...nodes: FakeSvgElement[]): void {
    this.children.push(...nodes);
  }

  get classList(): { add: (name: string) => void } {
    return { add: () => {} };
  }

  texts(): string[] {
    return [this.textContent, ...this.children.flatMap((c) => c.texts())].filter(Boolean);
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const GRID: DataTableScene = {
  kind: 'data-table',
  headers: ['n:3', 'n:4', 'n:5', 'n:6'],
  rows: [
    [18, 24, 30, 36],
    [21, null, 35, 42],
    [24, 32, 40, 48],
    [27, 36, 45, 54],
  ],
  rowLabels: ['n:6', 'n:7', 'n:8', 'n:9'],
  hiddenCell: { row: 1, col: 1 },
  minUnitPx: 40,
};

describe('data-table scene', () => {
  it('number refs render as the number; noun and label refs are unchanged', () => {
    expect(headerText('n:7')).toBe('7');
    expect(headerText('n:10')).toBe('10');
    expect(headerText('l:group_1')).toBe('Tổ 1');
    expect(headerText('i:ball')).toBe('quả bóng');
  });

  it('a times-table slice shows its row and column numbers and one ?', () => {
    vi.stubGlobal('document', {
      createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
    });
    const texts = (sceneRenderer.render(GRID as never) as unknown as FakeSvgElement).texts();
    for (const n of ['3', '4', '5', '6', '7', '8', '9']) expect(texts).toContain(n);
    expect(texts.filter((t) => t === '?')).toHaveLength(1);
    expect(texts.join(' ')).not.toContain('data.');
  });
});
