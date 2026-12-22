// A table label longer than its cell stuck out over the border ("ô tô đồ chơi", "Whole class").
// Long labels now take two lines, so the cells keep their size and the numbers stay large on a
// phone. Runs in node with a stubbed document, like the other scene tests.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DataTableScene } from '../../../data/data-scene-types';
import { setLanguage } from '../../../i18n/i18n';
import { headerText, sceneRenderer } from './data-table-scene-svg';

interface Drawn {
  readonly text: string;
  readonly x: number;
  readonly y: number;
}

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

  drawn(): Drawn[] {
    const own =
      this.tag === 'text'
        ? [
            {
              text: this.textContent,
              x: Number(this.attrs.get('x')),
              y: Number(this.attrs.get('y')),
            },
          ]
        : [];
    return [...own, ...this.children.flatMap((c) => c.drawn())];
  }
}

/** Ten characters ("Tuần trước") already touch the border when the phone falls back to its own
 *  font. */
const MAX_LINE = 9;
const HEADERS = ['i:car', 'i:doll', 'i:ball'];
const ROWS = ['l:row_boys', 'l:row_girls', 'l:row_all', 'l:row_grade', 'l:week_last'];

const TABLE: DataTableScene = {
  kind: 'data-table',
  headers: HEADERS,
  rows: ROWS.map(() => [1, 2, 3]),
  rowLabels: ROWS,
  minUnitPx: 40,
};

const drawTable = (): Drawn[] => {
  vi.stubGlobal('document', {
    createElementNS: (_ns: string, tag: string) => new FakeSvgElement(tag),
  });
  return (sceneRenderer.render(TABLE as never) as unknown as FakeSvgElement).drawn();
};

afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

describe('data-table labels', () => {
  for (const lang of ['vi', 'en'] as const)
    it(`fit their cell, a long one on two lines (${lang})`, () => {
      setLanguage(lang);
      const drawn = drawTable();
      expect(drawn.filter(({ text }) => text.length > MAX_LINE)).toEqual([]);
      for (const ref of [...HEADERS, ...ROWS]) {
        const label = headerText(ref);
        if (label.length <= MAX_LINE) {
          expect(drawn.map(({ text }) => text)).toContain(label);
          continue;
        }
        const at = drawn.findIndex(({ text }, i) => `${text} ${drawn[i + 1]?.text}` === label);
        expect(at, label).toBeGreaterThanOrEqual(0);
        const [first, second] = drawn.slice(at, at + 2) as [Drawn, Drawn];
        expect(second.x, label).toBe(first.x);
        expect(second.y - first.y, label).toBeGreaterThanOrEqual(15);
      }
    });

  it('keeps the words of a name together', () => {
    const texts = drawTable().map(({ text }) => text);
    for (const line of ['ô tô', 'đồ chơi', 'con', 'búp bê', 'Tuần', 'trước'])
      expect(texts).toContain(line);
  });
});
