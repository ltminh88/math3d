import { DirectionalLight, Group, Object3D, PerspectiveCamera, Scene, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { RedrawFlag } from './redraw-flag';
import { shouldRenderWorldFrame, WorldFrameLoop, type WorldFrameState } from './world-frame-loop';

const state = (paused: boolean, pausedForHook: boolean) =>
  ({
    paused,
    pausedForHook,
    sparks: [],
    bridge: { children: [] },
  }) as never;

describe('world frame render decision', () => {
  it('draws while unpaused', () => {
    expect(shouldRenderWorldFrame(state(false, false), false, false)).toBe(true);
  });

  it('hook pause draws while touching, skips when settled', () => {
    expect(shouldRenderWorldFrame(state(true, true), false, true)).toBe(true);
    expect(shouldRenderWorldFrame(state(true, true), false, false)).toBe(false);
  });

  it('dialog pause never draws for a touch', () => {
    expect(shouldRenderWorldFrame(state(true, false), false, true)).toBe(false);
  });

  it('a redraw owed draws even while paused', () => {
    expect(shouldRenderWorldFrame(state(true, false), true, false)).toBe(true);
  });
});

describe('first frame while paused', () => {
  it('still draws one frame after compiling finishes behind a dialog', async () => {
    let finishCompile!: () => void;
    const compile = new Promise<void>((resolve) => {
      finishCompile = resolve;
    });
    const render = vi.fn();
    const world = {
      scene: new Scene(),
      windmill: new Group(),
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
      destination: undefined,
      jumpVelocity: 0,
      active: false,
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
      renderer: { compileAsync: () => compile, render },
      timer: { reset: () => {}, update: () => {}, getDelta: () => 0 },
      paused: true,
      pausedForHook: false,
      onFrame: undefined,
      nearMilo: () => false,
    } as unknown as WorldFrameState;
    let tick: (() => void) | undefined;
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => {
      tick = cb;
      return 1;
    });
    try {
      const redraw = new RedrawFlag();
      const loop = new WorldFrameLoop(world, redraw);
      redraw.request(); // entering pause owes one frame, taken while the gate is shut
      loop.start();
      expect(render).not.toHaveBeenCalled();
      finishCompile();
      await Promise.resolve();
      await Promise.resolve();
      tick?.(); // still paused, no new request: the owed frame must draw now
      expect(render).toHaveBeenCalledTimes(1);
      tick?.();
      expect(render).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
