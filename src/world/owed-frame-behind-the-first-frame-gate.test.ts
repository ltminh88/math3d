// A dialog opened while the shaders of the first frame are still being compiled pauses the world and
// asks for one last frame. The gate cannot draw it yet: the frame stays owed until it can.
import { DirectionalLight, Group, Object3D, PerspectiveCamera, Scene, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { RedrawFlag } from './redraw-flag';
import { WorldFrameLoop, type WorldFrameState } from './world-frame-loop';

describe('a frame owed while the first one still waits for its shaders', () => {
  it('is drawn once they are ready, also behind an open dialog', async () => {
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
