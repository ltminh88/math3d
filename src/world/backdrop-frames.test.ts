// Behind the English home the village goes on moving, but only every third frame draws it: the
// child who does no maths looks for a stage there, and sees little more than the village's edges.
import { DirectionalLight, Group, Object3D, PerspectiveCamera, Scene, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RedrawFlag } from './redraw-flag';
import { WorldFrameLoop, type WorldFrameState } from './world-frame-loop';

const FRAME = 1 / 60;

/** A village without anything in it, on the title screen, whose shaders are ready at once. */
async function village(behindPage: boolean) {
  const render = vi.fn();
  const windmill = new Group();
  const world = {
    scene: new Scene(),
    windmill,
    bridge: new Group(),
    milo: new Object3D(),
    clouds: [],
    floaters: [],
    ripples: [],
    sparks: [],
    time: 0,
    camera: new PerspectiveCamera(),
    canvas: { clientWidth: 1194, clientHeight: 834 },
    player: new Object3D(),
    legs: [],
    keys: new Set<string>(),
    joystick: { x: 0, y: 0 },
    obstacles: [],
    bridgeCount: 0,
    jumpVelocity: 0,
    active: false,
    behindPage,
    target: new Vector3(),
    wanted: new Vector3(),
    yaw: 0.57,
    pitch: 0.95,
    distance: 42,
    viewPitch: 0.72,
    viewDistance: 120,
    viewShift: 0,
    sun: new DirectionalLight(),
    shadowSize: 0,
    sky: new Object3D(),
    renderer: { compileAsync: () => Promise.resolve(), render },
    timer: { reset: () => {}, update: () => {}, getDelta: () => FRAME },
    paused: false,
    pausedForHook: false,
    onFrame: undefined,
    nearMilo: () => false,
  };
  let next: (() => void) | undefined;
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
    next = callback;
    return 1;
  });
  const redraw = new RedrawFlag();
  new WorldFrameLoop(world as unknown as WorldFrameState, redraw).start();
  await Promise.resolve();
  await Promise.resolve();
  next?.(); // the frame owed since the shaders were compiled
  render.mockClear();
  return { world, windmill, redraw, render, tick: () => next?.() };
}

describe('the village behind a page', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is drawn on every third frame and moves in every one', async () => {
    const { windmill, render, tick } = await village(true);
    const drawn: number[] = [];
    const turned = windmill.rotation.z;
    for (let frame = 1; frame <= 9; frame++) {
      tick();
      if (render.mock.calls.length > drawn.length) drawn.push(frame);
    }
    expect(drawn).toEqual([3, 6, 9]);
    expect(turned - windmill.rotation.z).toBeCloseTo(9 * FRAME * 0.25);
  });

  it('is drawn at once when a picture is owed, as after the window changed its size', async () => {
    const { redraw, render, tick } = await village(true);
    redraw.request();
    tick();
    expect(render).toHaveBeenCalledTimes(1);
    tick();
    expect(render).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['the page is gone', { behindPage: false }],
    ['a child walks in it', { active: true }],
  ])('is drawn on every frame again once %s', async (_when, change) => {
    const { world, render, tick } = await village(true);
    Object.assign(world, change);
    for (let frame = 0; frame < 9; frame++) tick();
    expect(render).toHaveBeenCalledTimes(9);
  });
});
