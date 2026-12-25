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
function labelBottom(height: number, top: number, panelTop: number): number {
  const stage = createFieldStage(true);
  stage.fit(
    { width: 375, height, top, bottom: height - panelTop, right: 0 },
    plotBox(HALF, HALF),
    true,
  );
  const at = new Vector3(0, 0.2, HALF + 0.9).project(stage.camera);
  return ((1 - at.y) / 2) * height + 50;
}

describe('the equation under the plot on a small upright phone', () => {
  it.each([
    ['320x568, solved with the third hint open', 568, 150, 307],
    ['375x553, solved with the third hint open', 553, 157, 322],
    ['375x553, the fourth hint open on a planted plot', 553, 157, 335],
  ])('ends above the panel at %s', (_where, height, top, panelTop) => {
    expect(labelBottom(height, top, panelTop)).toBeLessThanOrEqual(panelTop);
  });
});
