// The hint that counts on from row to row writes a number beside every row. On a small phone the
// rows lie closer together than the numbers are high: they covered each other, and the first
// plants of their row as well.
import { OrthographicCamera, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProjectedLabels } from './field-projected-labels';

const SCREEN = { width: 375, height: 553 };
const HIGH = 22;

interface Label {
  text: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Just enough of a page: labels as wide as their text, all of one height. */
class FakeElement {
  className = '';
  textContent = '';
  hidden = false;
  style = { transform: '' };
  children: FakeElement[] = [];
  setAttribute(): void {}
  prepend(child: FakeElement): void {
    this.children.unshift(child);
  }
  append(child: FakeElement): void {
    this.children.push(child);
  }
  replaceChildren(): void {
    this.children = [];
  }
  get offsetWidth(): number {
    return this.hidden ? 0 : this.textContent.length * 9 + 16;
  }
  get offsetHeight(): number {
    return this.hidden ? 0 : HIGH;
  }
}

/** A camera that draws one unit as one px, with the origin in the middle of the screen. */
function flatCamera(): OrthographicCamera {
  const camera = new OrthographicCamera(-187.5, 187.5, 276.5, -276.5, 0.1, 100);
  camera.position.z = 10;
  return camera;
}

/** Numbers of `rows` rows whose stakes stand `gap` px apart at `stake` px from the left. */
function numbersBeside(rows: number, gap: number, stake: number): Label[] {
  const camera = flatCamera();
  const parent = new FakeElement();
  const labels = createProjectedLabels(parent as unknown as HTMLElement);
  labels.set(
    Array.from({ length: rows }, (_, row) => ({
      text: row === rows - 1 ? '?' : String((row + 1) * 4),
      at: new Vector3(stake - 187.5, 100 - row * gap, 0),
      anchor: 'right' as const,
    })),
  );
  labels.place(camera, SCREEN.width, SCREEN.height);
  return (parent.children[0]?.children ?? []).map((node) => {
    const [x, y] = (node.style.transform.match(/-?[\d.]+(?=px)/g) ?? []).map(Number);
    if (x === undefined || y === undefined) throw new Error(node.style.transform);
    const half = node.offsetWidth / 2;
    return {
      text: node.textContent,
      left: x - half,
      right: x + half,
      top: y - HIGH / 2,
      bottom: y + HIGH / 2,
    };
  });
}

const onEachOther = (all: Label[]): string[] =>
  all.flatMap((a, i) =>
    all
      .slice(i + 1)
      .filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
      .map((b) => `${a.text} and ${b.text}`),
  );

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => new FakeElement() });
});
afterEach(() => vi.unstubAllGlobals());

describe('the numbers beside the rows', () => {
  it.each([
    ['far apart', 4, 30],
    ['closer together than a number is high', 4, 18],
    ['ten in the room of six numbers', 10, 12],
    ['ten in the room of three numbers', 10, 7],
  ])('lie apart when the rows are %s', (_how, rows, gap) => {
    const all = numbersBeside(rows, gap, 170);
    expect(all).toHaveLength(rows);
    expect(onEachOther(all)).toEqual([]);
  });

  it('end before the stake of their row, off the plants', () => {
    for (const { right } of numbersBeside(10, 7, 170)) expect(right).toBeLessThanOrEqual(170);
  });

  it('stand in one column while there is room for that', () => {
    const [first, ...others] = numbersBeside(4, 30, 170);
    for (const { right } of others) expect(right).toBeCloseTo(first?.right ?? 0, 6);
  });

  it('never leave the screen', () => {
    for (const { left } of numbersBeside(10, 7, 60)) expect(left).toBeGreaterThanOrEqual(0);
  });
});

describe('the sum under the plot', () => {
  /** Is the sum shown when the panel begins `room` px below the plot? */
  const shownAbove = (room: number): boolean => {
    const parent = new FakeElement();
    const labels = createProjectedLabels(parent as unknown as HTMLElement);
    labels.set([{ text: '3 × 10 = ?', at: new Vector3(0, 0, 0), anchor: 'top' }]);
    labels.place(flatCamera(), SCREEN.width, SCREEN.height, SCREEN.height / 2 + room);
    return parent.children[0]?.children[0]?.hidden === false;
  };

  it('stays while its digits are in sight, and goes when the panel reaches them', () => {
    expect(shownAbove(HIGH + 4)).toBe(true);
    expect(shownAbove(HIGH * 0.75)).toBe(true);
    expect(shownAbove(HIGH * 0.65)).toBe(false);
  });

  it('comes back when the panel becomes lower again', () => {
    const parent = new FakeElement();
    const labels = createProjectedLabels(parent as unknown as HTMLElement);
    labels.set([{ text: '3 × 10 = ?', at: new Vector3(0, 0, 0), anchor: 'top' }]);
    const sum = parent.children[0]?.children[0];
    labels.place(flatCamera(), SCREEN.width, SCREEN.height, SCREEN.height / 2 + 2);
    expect(sum?.hidden).toBe(true);
    labels.place(flatCamera(), SCREEN.width, SCREEN.height, SCREEN.height / 2 + 60);
    expect(sum?.hidden).toBe(false);
  });
});
