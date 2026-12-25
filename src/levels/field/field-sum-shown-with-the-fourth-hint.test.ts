// With the fourth hint open on a planted plot at 375x553 the panel is tall, and the
// equation under the plot was not shown anywhere: the framing let it slide so far under
// the panel that the label was left out altogether.
import { Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProjectedLabels } from './field-projected-labels';
import { createFieldStage, plotBox } from './field-stage';
import { CELL } from './planting-grid-view';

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
    return this.hidden ? 0 : 120;
  }
  get offsetHeight(): number {
    return this.hidden ? 0 : 50;
  }
}

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => new FakeElement() });
});
afterEach(() => vi.unstubAllGlobals());

describe('the equation with the fourth hint open at 375x553', () => {
  it('is shown above the tall panel', () => {
    const half = (9 * CELL) / 2;
    const panelTop = 300;
    const stage = createFieldStage(true);
    stage.fit(
      { width: 375, height: 553, top: 157, bottom: 553 - panelTop, right: 0 },
      plotBox(half, half),
      true,
    );
    const parent = new FakeElement();
    const labels = createProjectedLabels(parent as unknown as HTMLElement);
    labels.set([{ text: '3 × 9 = ?', at: new Vector3(0, 0.2, half + 0.9), anchor: 'top' }]);
    labels.place(stage.camera, 375, 553, panelTop);
    expect(parent.children[0]?.children[0]?.hidden).toBe(false);
  });
});
