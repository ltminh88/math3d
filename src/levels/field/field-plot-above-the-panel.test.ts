// A hint and a remark make the panel higher, and in the first round of a run the line on top still
// tells the story: on a small phone that leaves less than the quarter of the screen the plot is
// promised. The child counts its rows, so it has to become smaller there, not lie under the panel.
// The camera goes far away for that, and once took the whole plot into the fog with it.
import type { Fog } from 'three';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createFieldStage, plotBox } from './field-stage';
import { CELL } from './planting-grid-view';

/** Half the side of a plot of ten rows. */
const HALF = (10 * CELL) / 2;

/** A phone with a plot of ten rows between the line on top and the panel. */
function phone(height: number, top: number, panelTop: number, zoomedOut = 1) {
  const stage = createFieldStage(true);
  stage.fit(
    { width: 375, height, top, bottom: height - panelTop, right: 0 },
    plotBox(HALF, HALF),
    true,
  );
  stage.setZoomFactor(zoomedOut);
  return stage;
}

/** Where the first and the last row are drawn. */
function rowsDrawn(...screen: Parameters<typeof phone>) {
  const [, , , zoomedOut] = screen;
  const { camera } = phone(screen[0], screen[1], screen[2], zoomedOut);
  const y = (z: number) => ((1 - new Vector3(0, 0, z).project(camera).y) / 2) * screen[0];
  return { first: y(CELL / 2 - HALF), last: y(HALF - CELL / 2) };
}

describe('the plot of the field between the line on top and the panel', () => {
  it.each([
    ['a hint is open', 157, 284],
    ['a hint and a remark are open', 157, 263],
  ])('keeps every row above the panel while %s', (_when, top, panelTop) => {
    const { first, last } = rowsDrawn(553, top, panelTop);
    expect(first).toBeGreaterThan(top);
    expect(last).toBeLessThan(panelTop - 8);
  });

  it('still draws a plot where the cards leave next to nothing', () => {
    const { first, last } = rowsDrawn(454, 190, 196);
    expect(last - first).toBeGreaterThan(20);
  });

  it('keeps the room of the label under the plot where there is enough', () => {
    const { last } = rowsDrawn(667, 120, 446);
    expect(last).toBeLessThan(446 - 56);
  });
});

describe('the fog over the field', () => {
  it.each([
    ['with everything in sight', 667, 120, 446, 1],
    ['with a hint and a remark open', 553, 157, 263, 1],
    ['zoomed out as far as it goes', 553, 157, 263, 1.6],
  ])('starts behind the plot %s', (_when, height, top, panelTop, zoomedOut) => {
    const { camera, scene } = phone(height, top, panelTop, zoomedOut);
    const fog = scene.fog as Fog;
    const depth = (x: number, z: number) =>
      -new Vector3(x, 0, z).applyMatrix4(camera.matrixWorldInverse).z;
    const farthest = Math.max(...[-HALF, HALF].flatMap((x) => [depth(x, -HALF), depth(x, HALF)]));
    expect(farthest).toBeLessThan(fog.near);
    expect(farthest).toBeLessThan(camera.far);
    // The meadow around the plot still fades into the sky before the camera stops drawing it.
    expect(fog.far).toBeGreaterThan(fog.near);
    expect(fog.far).toBeLessThanOrEqual(camera.far);
  });

  it('lies where it always did on a laptop', () => {
    const stage = createFieldStage(false);
    const view = { width: 1280, height: 720, top: 90, bottom: 0, right: 376 };
    stage.fit(view, plotBox(HALF, HALF), true);
    expect(stage.scene.fog).toMatchObject({ near: 40, far: 90 });
  });
});
