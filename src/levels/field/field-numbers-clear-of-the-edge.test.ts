// Zoomed right out on a sideways phone the plot sits left of centre and its rows lie a few
// px apart: the skip-count numbers need several columns, and the columns that would fall off
// the left edge used to pile up on it, on top of each other.
import { OrthographicCamera, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProjectedLabels } from './field-projected-labels';

const HIGH = 22;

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

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => new FakeElement() });
});
afterEach(() => vi.unstubAllGlobals());

describe('the numbers beside ten close rows near the left edge', () => {
  it('keep their columns instead of piling up on the edge', () => {
    const camera = new OrthographicCamera(-187.5, 187.5, 276.5, -276.5, 0.1, 100);
    camera.position.z = 10;
    const parent = new FakeElement();
    const labels = createProjectedLabels(parent as unknown as HTMLElement);
    labels.set(
      Array.from({ length: 10 }, (_, row) => ({
        text: row === 9 ? '?' : String((row + 1) * 4),
        at: new Vector3(60 - 187.5, 100 - row * 7, 0),
        anchor: 'right' as const,
      })),
    );
    labels.place(camera, 375, 553);
    const boxes = (parent.children[0]?.children ?? []).map((node) => {
      const [x, y] = (node.style.transform.match(/-?[\d.]+(?=px)/g) ?? []).map(Number);
      if (x === undefined || y === undefined) throw new Error(node.style.transform);
      const half = node.offsetWidth / 2;
      return { left: x - half, right: x + half, top: y - HIGH / 2, bottom: y + HIGH / 2 };
    });
    for (const box of boxes) expect(box.left).toBeGreaterThanOrEqual(0);
    const overlaps = boxes.flatMap((a, i) =>
      boxes
        .slice(i + 1)
        .filter(
          (b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
        ),
    );
    expect(overlaps).toEqual([]);
  });
});
