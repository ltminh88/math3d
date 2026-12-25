// Solved with the third hint open on a small upright phone, the panel grows tall and the
// equation under the plot used to slide under it: the plot was promised a quarter of the
// screen and the label paid for it. The label keeps its room; the plot takes what is left.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createFieldStage, plotBox } from './field-stage';
import { CELL } from './planting-grid-view';

/** Half the side of a plot of ten rows. */
const HALF = (10 * CELL) / 2;

/** Where the equation label (50 px high, hung under the front edge) ends on screen. */
function labelBottom(width: number, height: number, top: number, panelTop: number): number {
  const stage = createFieldStage(true);
  stage.fit({ width, height, top, bottom: height - panelTop, right: 0 }, plotBox(HALF, HALF), true);
  const at = new Vector3(0, 0.2, HALF + 0.9).project(stage.camera);
  return ((1 - at.y) / 2) * height + 50;
}

describe('the equation under the plot on a small upright phone', () => {
  it.each([
    ['320x568, solved with the third hint open', 320, 568, 150, 307],
    ['375x553, solved with the third hint open', 375, 553, 157, 322],
    ['375x553, the fourth hint open on a planted plot', 375, 553, 157, 335],
  ])('ends above the panel at %s', (_where, width, height, top, panelTop) => {
    expect(labelBottom(width, height, top, panelTop)).toBeLessThanOrEqual(panelTop);
  });

  it('still lets the child zoom in on the plot step by step', () => {
    const stage = createFieldStage(true);
    const box = plotBox(HALF, HALF);
    stage.fit({ width: 375, height: 667, top: 157, bottom: 667 - 400, right: 0 }, box, true);
    const away = () => stage.camera.position.distanceTo(box.getCenter(new Vector3()));
    const seen = [1, 0.8, 0.64, 0.6].map((factor) => {
      stage.setZoomFactor(factor);
      return away();
    });
    const [rest = 0] = seen;
    expect(seen.map((distance) => distance / rest)).toEqual([
      1,
      expect.closeTo(0.8),
      expect.closeTo(0.64),
      expect.closeTo(0.6),
    ]);
  });
});
