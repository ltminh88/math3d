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

/** True when the player ended within 1 of the tap (arrived, not just stopped). */
function arrived(s: PlayerControlState, tap: Vector3): boolean {
  return Math.hypot(s.player.position.x - tap.x, s.player.position.z - tap.z) < 1;
}

/**
 * Runs a reroute step by step, returning where the player ended, whether it
 * arrived, and where the final leg actually began (the player's position when
 * the destination became the tap — not the mouth coordinate, which can be up
 * to 0.2 away and takes a different path around an obstacle).
 */
function runReroute(
  s: PlayerControlState,
  tap: Vector3,
  dt: number,
  maxSeconds = 60,
): { ended: boolean; finalLegStart: Vector3 | undefined } {
  let finalLegStart: Vector3 | undefined;
  for (let t = 0; t < maxSeconds; t += dt) {
    if (s.destination === undefined) return { ended: true, finalLegStart };
    if (
      finalLegStart === undefined &&
      s.waypoints !== undefined &&
      s.waypoints.length === 0 &&
      s.destination !== undefined &&
      Math.hypot(s.destination.x - tap.x, s.destination.z - tap.z) < 0.01
    ) {
      finalLegStart = s.player.position.clone();
    }
    stepPlayer(s, dt);
  }
  return { ended: s.destination === undefined, finalLegStart };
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

  // R422 repro: at 20 Hz the old distance-based progress guard cut the final
  // leg (PR stopped 20.6 from the tap after 7.1 s) while a plain tap from the
  // exact final-leg start arrived. The position-based guard only stops a walk
  // that is truly not moving, so the reroute must arrive wherever the plain
  // tap from the final-leg start does.
  const r422Tap = new Vector3(-39.93, 0, -0.92);
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it(`the R422 final leg arrives at dt ${dt} (stand 13,2, tap -39.93,-0.92)`, () => {
      const obstacles = realObstacles();
      const rerouted = state({ x: 13, z: 2, obstacles });
      rerouteTo(rerouted, r422Tap);
      const run = runReroute(rerouted, r422Tap, dt);
      expect(run.ended).toBe(true);
      expect(arrived(rerouted, r422Tap)).toBe(true);
      const start = run.finalLegStart ?? new Vector3(13, 0, 2);
      const plain = state({
        x: start.x,
        z: start.z,
        obstacles,
        destination: r422Tap.clone(),
      });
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
    const check = (startX: number, startZ: number, tap: Vector3, dt: number, dir: string) => {
      const s = state({ x: startX, z: startZ, obstacles });
      rerouteTo(s, tap);
      const run = runReroute(s, tap, dt);
      if (!run.ended) {
        failed.push(
          `${dir} dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) still walking at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
        );
        return;
      }
      // The final leg must not stop sooner than a plain tap on main: when the
      // reroute stops short, a plain tap from the exact final-leg start must
      // not arrive.
      if (!arrived(s, tap)) {
        const start = run.finalLegStart ?? new Vector3(startX, 0, startZ);
        const plain = state({
          x: start.x,
          z: start.z,
          obstacles,
          destination: tap.clone(),
        });
        if (walkUntilDone(plain, dt) && arrived(plain, tap)) {
          failed.push(
            `${dir} dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) main arrives but PR stops at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
          );
        }
      }
    };
    for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(12 + random() * 55, 0, -41 + random() * 82);
        check(-6, 6, tap, dt, 'west->east');
      }
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(-47 + random() * 50, 0, -41 + random() * 82);
        check(20, 6, tap, dt, 'east->west');
      }
    }
    expect(failed).toEqual([]);
  });
});
