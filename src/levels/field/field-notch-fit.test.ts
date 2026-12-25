// A notched phone held sideways reserves a strip on the left; the fitted plot
// (stakes and basket included) must start right of it, not under the notch.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createFieldStage, plotBox } from './field-stage';

const screenLeft = (left: number): number => {
  const stage = createFieldStage(false);
  const box = plotBox(5, 1.5);
  const view = { width: 844, height: 390, top: 150, bottom: 0, right: 379, left };
  stage.fit(view, box, true);
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 8; i++) {
    const corner = new Vector3(
      i & 1 ? box.max.x : box.min.x,
      i & 2 ? box.max.y : box.min.y,
      i & 4 ? box.max.z : box.min.z,
    ).project(stage.camera);
    min = Math.min(min, ((corner.x + 1) / 2) * view.width);
  }
  return min;
};

describe('field fit beside a notch', () => {
  it('keeps the fitted plot right of the reserved strip', () => {
    expect(screenLeft(47)).toBeGreaterThanOrEqual(59);
  });

  it('moves the plot right compared with no notch', () => {
    expect(screenLeft(47)).toBeGreaterThan(screenLeft(0) + 20);
  });
});
