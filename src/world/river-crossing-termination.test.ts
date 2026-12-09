// Tap-to-move across the river always ends: the final leg walks straight to
// the tap exactly like a plain tap on main (no detour), so a tap inside an
// obstacle's clearance stops against that obstacle instead of orbiting it
// forever. The sweep runs on the real 210-obstacle field built headless.
import { Group, Mesh, Scene, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSeededLcg } from '../config/seeded-lcg';
import { bridgeWaypoints } from './bridge-waypoints';
import { type PlayerControlState, stepPlayer } from './player-controller';
import type { ObstacleCircle } from './world-build-context';
import { buildWorldScene, type WorldBuildTargets } from './world-build-pipeline';

// Node test environment: a canvas whose 2D context records nothing (signpost text atlas).
function stubCanvas(): void {
  const context = new Proxy(
    { measureText: () => ({ width: 10 }) },
    { get: (target, key) => (key in target ? target[key as 'measureText'] : () => undefined) },
  );
  vi.stubGlobal('document', {
    createElement: () => ({ width: 0, height: 0, getContext: () => context }),
  });
}

let cachedObstacles: ObstacleCircle[] | undefined;

/** The real obstacle field (210 circles, seeded scatter + VLM), built once. */
function realObstacles(): ObstacleCircle[] {
  if (cachedObstacles) return cachedObstacles;
  const ctx: WorldBuildTargets = {
    scene: new Scene(),
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
    player: new Group(),
    milo: new Group(),
    bridge: new Group(),
    clouds: [],
    sky: new Mesh(),
    lowPower: false,
  };
  buildWorldScene(ctx);
  cachedObstacles = ctx.obstacles;
  return cachedObstacles;
}

function state(over: Partial<PlayerControlState> & { x?: number; z?: number }): PlayerControlState {
  const player = new Group();
  player.position.set(over.x ?? -6, 0, over.z ?? 6);
  return {
    player,
    legs: [],
    keys: new Set<string>(),
    joystick: { x: 0, y: 0 },
    obstacles: [],
    bridgeCount: 6,
    yaw: 0,
    time: 0,
    destination: undefined,
    jumpVelocity: 0,
    ...over,
  };
}

/** A reroute to the far bank from `from`, the way moveToScreen builds it. */
function rerouteTo(s: PlayerControlState, to: Vector3): void {
  const wps = bridgeWaypoints(s.player.position, to, s.bridgeCount);
  if (!wps) throw new Error('no reroute for this tap');
  s.destination = wps[0];
  s.waypoints = wps.slice(1);
}

/** Runs until the walk ends (destination cleared) or 60 s pass; true when it ended. */
function walkUntilDone(s: PlayerControlState, dt: number, maxSeconds = 60): boolean {
  for (let t = 0; t < maxSeconds; t += dt) {
    if (s.destination === undefined) return true;
    stepPlayer(s, dt);
  }
  return s.destination === undefined;
}

describe('river crossing always ends', () => {
  beforeEach(stubCanvas);
  afterEach(() => vi.unstubAllGlobals());

  // The reviewer repro: a tree at (27.61, -9.86, r 0.53), tap at (28, -10)
  // from the village start. Before the fix the child ran forever (40 s+ at
  // 120/60 Hz, ~65 units in the last 10 s); now the walk ends against the tree.
  const reproTree = { x: 27.61, z: -9.86, radius: 0.53 };
  const reproTap = new Vector3(28, 0, -10);
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it(`the repro tap ends against the tree at dt ${dt}`, () => {
      const obstacles = realObstacles();
      const s = state({ x: -6, z: 6, obstacles });
      rerouteTo(s, reproTap);
      expect(walkUntilDone(s, dt)).toBe(true);
      const toTree = Math.hypot(
        s.player.position.x - reproTree.x,
        s.player.position.z - reproTree.z,
      );
      expect(toTree).toBeGreaterThan(0.8);
      expect(toTree).toBeLessThan(1.1);
    });
    it(`the repro final leg matches a plain tap from the east mouth at dt ${dt}`, () => {
      const obstacles = realObstacles();
      const rerouted = state({ x: -6, z: 6, obstacles });
      rerouteTo(rerouted, reproTap);
      expect(walkUntilDone(rerouted, dt)).toBe(true);
      const plain = state({ x: 11, z: 0, obstacles, destination: reproTap.clone() });
      expect(walkUntilDone(plain, dt)).toBe(true);
      const gap = Math.hypot(
        rerouted.player.position.x - plain.player.position.x,
        rerouted.player.position.z - plain.player.position.z,
      );
      expect(gap).toBeLessThan(1);
    });
  }

  it('every random tap on the real field ends within 60 s (1200 each way x 3 dt)', {
    timeout: 300_000,
  }, () => {
    const obstacles = realObstacles();
    const random = createSeededLcg(420);
    const failed: string[] = [];
    for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(12 + random() * 55, 0, -41 + random() * 82);
        const s = state({ x: -6, z: 6, obstacles });
        rerouteTo(s, tap);
        if (!walkUntilDone(s, dt)) {
          failed.push(
            `west->east dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) still walking at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
          );
        }
      }
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(-47 + random() * 50, 0, -41 + random() * 82);
        const s = state({ x: 20, z: 6, obstacles });
        rerouteTo(s, tap);
        if (!walkUntilDone(s, dt)) {
          failed.push(
            `east->west dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) still walking at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
          );
        }
      }
    }
    expect(failed).toEqual([]);
  });
});
