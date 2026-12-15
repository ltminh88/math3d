// Render-on-demand: a session that says it does not want rendering (its
// question panel covers the scene) is updated every frame but not drawn,
// until it wants rendering again or a redraw is owed (the run opening,
// a resize, a restored WebGL context, returning to the tab).
import { PerspectiveCamera, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { LevelHost, type LevelHostPorts } from './level-host';
import type { LevelContext, LevelDefinition, LevelModule, LevelResult } from './level-types';

function fakePorts(touch = { needs: false }) {
  let pending: ((t: number) => void) | undefined;
  let onResize: ((w: number, h: number) => void) | undefined;
  let onRedraw: (() => void) | undefined;
  const events: string[] = [];
  let redrawStops = 0;
  let exitRun: ((result: LevelResult) => void) | undefined;
  const ports: LevelHostPorts = {
    world: { suspend: () => {}, resume: () => {} },
    renderer: {
      render: () => events.push('render'),
      setSize: () => {},
    },
    requestFrame: (callback) => {
      pending = callback;
      return 1;
    },
    cancelFrame: () => {
      pending = undefined;
    },
    saveRendererState: () => () => {},
    watchResize: (callback) => {
      onResize = callback;
      callback(412, 780);
      return () => {};
    },
    watchRedraw: (callback) => {
      onRedraw = callback;
      return () => {
        redrawStops += 1;
      };
    },
    touchNeedsFrame: () => touch.needs,
    openRun: (_definition, _disposer, exit) => {
      exitRun = exit;
      return {
        context: {} as Omit<LevelContext, 'exit' | 'disposer' | 'definition'>,
        close: (_result: LevelResult) => {},
      };
    },
  };
  return {
    ports,
    renders: () => events.filter((e) => e === 'render').length,
    resize: (w: number, h: number) => onResize?.(w, h),
    redraw: () => onRedraw?.(),
    redrawStops: () => redrawStops,
    exit: (result: LevelResult) => exitRun?.(result),
    tick: (t: number) => {
      const callback = pending;
      pending = undefined;
      callback?.(t);
    },
  };
}

const definition = (module: LevelModule): LevelDefinition => ({
  id: 'island',
  regionId: 'meadow',
  tables: [3, 4],
  rounds: 8,
  stages: 1,
  requires: 'bridge',
  load: async () => module,
});

describe('level host render-on-demand', () => {
  it('updates every frame but skips drawing while the session does not want rendering', async () => {
    const f = fakePorts();
    let wants = true;
    let updates = 0;
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {
            updates += 1;
          },
          wantsRender: () => wants,
        }),
      }),
    );
    f.tick(1000);
    expect(f.renders()).toBe(1);
    wants = false;
    f.tick(1016);
    f.tick(1032);
    f.tick(1048);
    expect(updates).toBe(4);
    expect(f.renders()).toBe(1);
    wants = true;
    f.tick(1064);
    expect(f.renders()).toBe(2);
  });

  it('draws one frame after a resize even while rendering is unwanted', async () => {
    const f = fakePorts();
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {},
          wantsRender: () => false,
        }),
      }),
    );
    f.tick(1000);
    expect(f.renders()).toBe(1); // the frame owed when the run opens
    f.tick(1008);
    expect(f.renders()).toBe(1);
    f.resize(780, 412);
    f.tick(1016);
    expect(f.renders()).toBe(2);
    f.tick(1032);
    expect(f.renders()).toBe(2);
  });

  it('draws one frame when a redraw is owed from outside, then skips again', async () => {
    const f = fakePorts();
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {},
          wantsRender: () => false,
        }),
      }),
    );
    f.tick(1000);
    expect(f.renders()).toBe(1); // the frame owed when the run opens
    f.tick(1008);
    expect(f.renders()).toBe(1);
    f.redraw();
    f.tick(1016);
    expect(f.renders()).toBe(2);
    f.tick(1032);
    expect(f.renders()).toBe(2);
  });

  it('leaving the level stops the redraw watch', async () => {
    const f = fakePorts();
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {},
          wantsRender: () => false,
        }),
      }),
    );
    f.tick(1000);
    f.exit({ completed: false });
    expect(f.redrawStops()).toBe(1);
  });

  it('a session without the flag renders every frame, as before', async () => {
    const f = fakePorts();
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {},
        }),
      }),
    );
    f.tick(1000);
    f.tick(1016);
    expect(f.renders()).toBe(2);
  });
});

describe('level host touch frames', () => {
  it('draws while covered when a finger is down, skips when settled', async () => {
    const touch = { needs: false };
    const f = fakePorts(touch);
    const host = new LevelHost(f.ports);
    await host.enter(
      definition({
        start: () => ({
          scene: new Scene(),
          camera: new PerspectiveCamera(),
          update: () => {},
          wantsRender: () => false,
        }),
      }),
    );
    f.tick(1000);
    expect(f.renders()).toBe(1); // opening frame
    f.tick(1016);
    expect(f.renders()).toBe(1);
    touch.needs = true;
    f.tick(1032);
    f.tick(1048);
    expect(f.renders()).toBe(3);
    touch.needs = false;
    f.tick(1064);
    expect(f.renders()).toBe(3);
  });
});
