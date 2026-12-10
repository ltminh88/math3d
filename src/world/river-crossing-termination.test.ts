// Tap-to-move across the river always ends: the final leg walks straight to
// the tap exactly like a plain tap on main (no detour), so a tap inside an
// obstacle's clearance stops against that obstacle instead of orbiting it
// forever. The sweep runs on the real obstacle field built headless: the 210
// circles from the scatter pass, plus the 13 level gates and the shop stall
// (the game adds those to the same list at runtime).
import { Group, Mesh, Scene, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVEL_GATES } from '../config/level-gate-config';
import { SHOP_STALL } from '../config/regions';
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

/**
 * The real obstacle field, built once: the 210 circles from the scatter pass,
 * plus the 13 level gates and the shop stall. The gates add three circles
 * each — a post at each side and the portal in the middle — with the same
 * offsets and radii as the gate builder
 * (`src/levels/shared/level-gate-builder.ts`), honouring each gate's facing.
 * The stall adds one circle (`src/shop/shop-stall-builder.ts`).
 */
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
  for (const gate of LEVEL_GATES) {
    const cos = Math.cos(gate.facing);
    const sin = Math.sin(gate.facing);
    for (const [dx, radius] of [
      [-1.3, 0.3],
      [0, 0.95],
      [1.3, 0.3],
    ] as const) {
      ctx.obstacles.push({
        x: gate.position[0] + dx * cos,
        z: gate.position[1] - dx * sin,
        radius,
      });
    }
  }
  ctx.obstacles.push({ x: SHOP_STALL.position[0], z: SHOP_STALL.position[1], radius: 1.5 });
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

  // The reviewer repro: a tree at (27.96, 5.21, r 0.50), tap at (28, 5)
  // from the village start. Before the fix the child ran forever (40 s+ at
  // 120/60 Hz, ~65 units in the last 10 s); now the walk ends against the tree.
  // (The first tree for this repro, at (27.61, -9.86), is now behind the
  // garden gate (21.8, -6): the child wedges between the gate's posts on the
  // final leg and never reaches that tree, so the repro moved to a tree with
  // a clear path from the east mouth.)
  const reproTree = { x: 27.96, z: 5.21, radius: 0.5 };
  const reproTap = new Vector3(28, 0, 5);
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

  // The position-based guard only stops a walk that is truly not moving, so
  // the reroute must arrive wherever the plain tap from the final-leg start
  // does. (At 20 Hz the old distance-based guard cut the final leg: the
  // reroute stopped 20.6 from the tap after 7.1 s while a plain tap from the
  // exact final-leg start arrived.)
  const finalLegTap = new Vector3(-39.93, 0, -0.92);
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it(`the final leg arrives at dt ${dt} (stand 13,2, tap -39.93,-0.92)`, () => {
      const obstacles = realObstacles();
      const rerouted = state({ x: 13, z: 2, obstacles });
      rerouteTo(rerouted, finalLegTap);
      const run = runReroute(rerouted, finalLegTap, dt);
      expect(run.ended).toBe(true);
      expect(arrived(rerouted, finalLegTap)).toBe(true);
      const start = run.finalLegStart ?? new Vector3(13, 0, 2);
      const plain = state({
        x: start.x,
        z: start.z,
        obstacles,
        destination: finalLegTap.clone(),
      });
      expect(walkUntilDone(plain, dt)).toBe(true);
      const gap = Math.hypot(
        rerouted.player.position.x - plain.player.position.x,
        rerouted.player.position.z - plain.player.position.z,
      );
      expect(gap).toBeLessThan(1);
    });
  }

  // The island-gate walk: at dt 0.05 the child oscillated 0.1–0.3 around the
  // island gate post (-8, 10) on the leg to the bridge mouth and never stopped
  // (destination still set after 150 s), because the oscillation is larger
  // than the 0.01 progress radius. A leg with waypoints after it tolerates
  // that oscillation, so the guard ends the walk after 2 s without moving.
  it('the island-gate walk ends at dt 0.05 (stand -36.5,34.5, tap 18,5)', () => {
    const obstacles = realObstacles();
    const s = state({ x: -36.5, z: 34.5, obstacles });
    rerouteTo(s, new Vector3(18, 0, 5));
    expect(walkUntilDone(s, 1 / 20, 120)).toBe(true);
  });

  it('every tap on the real field ends within 120 s (grid step 1.5 + 1200 random each way x 3 dt)', {
    timeout: 600_000,
  }, () => {
    const obstacles = realObstacles();
    const random = createSeededLcg(420);
    const failed: string[] = [];
    let stoppedBeforeFinalLeg = 0;
    const check = (startX: number, startZ: number, tap: Vector3, dt: number, dir: string) => {
      const s = state({ x: startX, z: startZ, obstacles });
      rerouteTo(s, tap);
      const run = runReroute(s, tap, dt, 120);
      if (!run.ended) {
        failed.push(
          `${dir} dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) still walking at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
        );
        return;
      }
      // The final leg must not stop sooner than a plain tap on main: when the
      // reroute stops short AFTER reaching the final leg, a plain tap from
      // the exact final-leg start must not arrive. (A stop on the way to the
      // bridge mouth is not compared: the reroute must go via the mouth while
      // a plain tap walks straight across the river, so the paths differ.)
      if (!arrived(s, tap)) {
        if (run.finalLegStart === undefined) {
          stoppedBeforeFinalLeg++;
          return;
        }
        const start = run.finalLegStart;
        const plain = state({
          x: start.x,
          z: start.z,
          obstacles,
          destination: tap.clone(),
        });
        if (walkUntilDone(plain, dt, 120) && arrived(plain, tap)) {
          failed.push(
            `${dir} dt=${dt} tap=(${tap.x.toFixed(1)}, ${tap.z.toFixed(1)}) main arrives but PR stops at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
          );
        }
      }
    };
    // A grid of start points (step 1.5) over the walkable ground, skipping the
    // river band and any point inside an obstacle's clearance: the child can
    // stand anywhere, so the sweep must cover every corner, including the
    // island gate (-8, 10) where a slow-frame walk once oscillated forever.
    const walkable = (x: number, z: number): boolean => {
      if (x > 3.7 && x < 10.3) return false;
      return !obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.radius + 0.35 + 0.1);
    };
    for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
      for (let x = -48; x <= 68; x += 1.5) {
        for (let z = -42; z <= 42; z += 1.5) {
          if (!walkable(x, z)) continue;
          const tap =
            x < 4
              ? new Vector3(12 + random() * 55, 0, -41 + random() * 82)
              : new Vector3(-47 + random() * 50, 0, -41 + random() * 82);
          check(x, z, tap, dt, x < 4 ? 'grid west->east' : 'grid east->west');
        }
      }
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(12 + random() * 55, 0, -41 + random() * 82);
        check(-6, 6, tap, dt, 'west->east');
      }
      for (let i = 0; i < 1200; i++) {
        const tap = new Vector3(-47 + random() * 50, 0, -41 + random() * 82);
        check(20, 6, tap, dt, 'east->west');
      }
    }
    // Walks that stop on the way to the bridge mouth (never reaching the
    // final leg) are counted, not failed: the plain-tap comparison does not
    // apply there, but the count shows how often the wider guard cuts a
    // leg that was still heading for the mouth.
    console.log(`stopped before the final leg: ${stoppedBeforeFinalLeg}`);
    expect(failed).toEqual([]);
  });
});
