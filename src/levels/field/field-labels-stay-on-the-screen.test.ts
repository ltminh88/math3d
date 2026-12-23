// The numbers beside the rows and the sum under the plot are pinned to the field, and the child may
// zoom in until the rows start outside the screen: the numbers went out with them, "20" read as "0"
// first and then nothing was left to count on with.
import { OrthographicCamera, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProjectedLabels, type PinnedLabel } from './field-projected-labels';

const SCREEN = { width: 1024, height: 768 };
const WIDE = 40;
const HIGH = 30;

/** Just enough of a page: every label is as large as the next. */
class FakeElement {
  className = '';
  textContent = '';
  hidden = false;
  style = { transform: '' };
  children: FakeElement[] = [];
  readonly offsetWidth = WIDE;
  readonly offsetHeight = HIGH;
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
}

/** Labels over a field drawn with one px to the unit, the origin in the corner of the screen. */
function pinned() {
  const camera = new OrthographicCamera(0, SCREEN.width, 0, -SCREEN.height, 0.1, 100);
  camera.position.z = 10;
  const parent = new FakeElement();
  const labels = createProjectedLabels(parent as unknown as HTMLElement);
  return {
    set: (all: PinnedLabel[]) => labels.set(all),
    place: (floor?: number) => labels.place(camera, SCREEN.width, SCREEN.height, floor),
    shown: () =>
      (parent.children[0]?.children ?? [])
        .filter(({ hidden }) => !hidden)
        .map(({ style, textContent }) => {
          const [x = Number.NaN] = (style.transform.match(/-?[\d.]+(?=px)/g) ?? []).map(Number);
          return { text: textContent, left: x - WIDE / 2, right: x + WIDE / 2 };
        }),
  };
}

const at = (x: number, y: number) => new Vector3(x, -y, 0);

/** Numbers of rows `gap` px apart that start `stake` px from the left of the screen. */
const beside = (stake: number, gap: number): PinnedLabel[] =>
  ['10', '20', '?'].map((text, row) => ({ text, at: at(stake, 200 + row * gap), anchor: 'right' }));

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => new FakeElement() });
});
afterEach(() => vi.unstubAllGlobals());

describe('the numbers beside the rows', () => {
  it('end where their rows start while there is room for that', () => {
    const { set, place, shown } = pinned();
    set(beside(300, 60));
    place();
    expect(shown().map(({ right }) => Math.round(right))).toEqual([300, 300, 300]);
  });

  it.each([
    ['close to the edge', 25, 60],
    ['past the edge', -120, 90],
    ['past the edge and close together', -5, 20],
  ])('stay whole when the rows start %s', (_where, stake, gap) => {
    const { set, place, shown } = pinned();
    set(beside(stake, gap));
    place();
    expect(shown().map(({ text }) => text)).toEqual(['10', '20', '?']);
    for (const { left } of shown()) expect(left).toBeGreaterThanOrEqual(0);
  });
});

describe('a label the panel lies on', () => {
  it('is left out, also when it is written anew', () => {
    const { set, place, shown } = pinned();
    set([{ text: '3 × 10 = ?', at: at(500, 400), anchor: 'top' }]);
    place(402);
    expect(shown()).toEqual([]);
    set([{ text: '3 × 10 = 30', at: at(500, 400), anchor: 'top' }]);
    expect(shown()).toEqual([]);
    place(460);
    expect(shown()).toHaveLength(1);
  });
});
