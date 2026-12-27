// After a stage the village behind the English home is one still picture: only what is owed (the
// page coming up, the tablet turned) is drawn. In full view it always moves.
import { Object3D, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BackdropFrames } from './backdrop-frames';
import { updateCameraRig } from './camera-rig';

const tenFrames = (behindPage: boolean, still: boolean) => {
  const backdrop = new BackdropFrames();
  return Array.from({ length: 10 }, () => backdrop.due(behindPage, still)).filter(Boolean).length;
};

describe('the village behind a page', () => {
  it('draws nothing by itself once it stands still', () => {
    expect(tenFrames(true, true)).toBe(0);
  });

  it('is drawn in every frame in full view, even if nobody said that it may move again', () => {
    expect(tenFrames(false, true)).toBe(10);
  });
});

const VILLAGE = new Vector3(8, 0, 0);

/** The title screen's camera as a walk through the village left it: near, and looking down. */
function camera(stillBehindPage: boolean, width: number, height: number) {
  const canvas = { clientWidth: width, clientHeight: height } as HTMLCanvasElement;
  const rig = {
    camera: new PerspectiveCamera(46, width / height),
    canvas,
    player: new Object3D(),
    active: false,
    stillBehindPage,
    target: new Vector3(),
    wanted: new Vector3(),
    yaw: 0.57,
    pitch: 0.95,
    distance: 42,
    viewPitch: 0.95,
    viewDistance: 42,
    viewShift: 0,
  };
  return {
    rig,
    /** Where the camera stands after `frames` frames; waking up, the first one takes no time. */
    placeAfter(frames: number): Vector3 {
      updateCameraRig(rig, 0);
      for (let i = 1; i < frames; i++) updateCameraRig(rig, 1 / 60);
      return rig.camera.position.clone();
    },
  };
}

describe('the camera of the still picture', () => {
  it.each([
    ['sideways', 1194, 834, 120],
    ['upright', 834, 1194, 175],
  ])('stands where its glide would end, the tablet held %s', (_way, width, height, far) => {
    expect(camera(true, width, height).placeAfter(1).distanceTo(VILLAGE)).toBeCloseTo(far, 5);
    expect(camera(false, width, height).placeAfter(1).distanceTo(VILLAGE)).toBeLessThan(60);
  });

  it('has moved aside for the menu on a wide screen from the first picture on', () => {
    const { rig, placeAfter } = camera(true, 1194, 834);
    placeAfter(1);
    expect(rig.camera.view?.offsetX).toBeCloseTo(-0.16 * 1194, 5);
  });

  it('shows the same view in every further picture, while the title screen turns', () => {
    const { placeAfter } = camera(true, 1194, 834);
    const first = placeAfter(1);
    expect(placeAfter(600).distanceTo(first)).toBeCloseTo(0, 5);
    const turning = camera(false, 1194, 834);
    const settled = turning.placeAfter(600);
    expect(turning.placeAfter(600).distanceTo(settled)).toBeGreaterThan(10);
  });
});
