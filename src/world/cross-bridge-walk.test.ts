// The "Qua cầu" walk always finishes: a grid of points within the show
// radius of either mouth reaches the far bank at all four timesteps, and
// pressing while jumping, while another walk is running, or with an obstacle
// in the way still ends (never walks forever). Runs on the real obstacle
// field built headless, like river-crossing-termination.
import { Group, Mesh, Scene, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVEL_GATES } from '../config/level-gate-config';
import { SHOP_STALL } from '../config/regions';
import {
  CROSS_BRIDGE_RADIUS,
  CROSS_BRIDGE_TARGET_EAST_X,
  CROSS_BRIDGE_TARGET_WEST_X,
  crossBridgeDestination,
  crossBridgeWalk,
  crossBridgeWaypoints,
  onRiverBank,
} from './cross-bridge-walk';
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

/** The real obstacle field (see river-crossing-termination.test.ts). */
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

/** Runs until the walk ends (destination cleared) or 60 s pass; true when it ended. */
function walkUntilDone(s: PlayerControlState, dt: number, maxSeconds = 60): boolean {
  for (let t = 0; t < maxSeconds; t += dt) {
    if (s.destination === undefined) return true;
    stepPlayer(s, dt);
  }
  return s.destination === undefined;
}

/** True when the player ended within 1 of `to` (arrived, not just stopped). */
function arrived(s: PlayerControlState, to: Vector3): boolean {
  return Math.hypot(s.player.position.x - to.x, s.player.position.z - to.z) < 1;
}

describe('cross-bridge walk', () => {
  beforeEach(stubCanvas);
  afterEach(() => vi.unstubAllGlobals());

  it('targets the far bank from either bank (and keeps going on the bridge)', () => {
    expect(crossBridgeDestination({ x: -6, z: 6 })).toEqual(
      new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0),
    );
    expect(crossBridgeDestination({ x: 15, z: 2 })).toEqual(
      new Vector3(CROSS_BRIDGE_TARGET_WEST_X, 0, 0),
    );
    expect(crossBridgeDestination({ x: 5, z: 0 })).toEqual(
      new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0),
    );
    expect(crossBridgeDestination({ x: 9, z: 0 })).toEqual(
      new Vector3(CROSS_BRIDGE_TARGET_WEST_X, 0, 0),
    );
  });

  it('routes via the bridge mouths and ends clearly on the far bank', () => {
    const west = crossBridgeWaypoints({ x: 0, z: 3 }, 6);
    expect(west).toBeDefined();
    expect(west?.map((p) => [p.x, p.z])).toEqual([
      [3, 0],
      [11, 0],
      [CROSS_BRIDGE_TARGET_EAST_X, 0],
    ]);
    const east = crossBridgeWaypoints({ x: 15, z: -2 }, 6);
    expect(east).toBeDefined();
    expect(east?.map((p) => [p.x, p.z])).toEqual([
      [11, 0],
      [3, 0],
      [CROSS_BRIDGE_TARGET_WEST_X, 0],
    ]);
  });

  it('does nothing when the bridge is unfinished', () => {
    expect(crossBridgeWaypoints({ x: 0, z: 3 }, 0)).toBeUndefined();
    expect(crossBridgeWaypoints({ x: 0, z: 3 }, 5)).toBeUndefined();
  });

  it('pressing while jumping still walks across (jump is vertical, walk is horizontal)', () => {
    const obstacles = realObstacles();
    for (const dt of [1 / 20, 1 / 30, 1 / 60, 1 / 120]) {
      const s = state({ x: 0, z: 3, obstacles, jumpVelocity: 2 });
      crossBridgeWalk(s);
      expect(s.destination).toBeDefined();
      expect(walkUntilDone(s, dt)).toBe(true);
      expect(arrived(s, new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0))).toBe(true);
    }
  });

  it('pressing while another walk is running replaces it with the crossing', () => {
    const obstacles = realObstacles();
    for (const dt of [1 / 20, 1 / 30, 1 / 60, 1 / 120]) {
      const s = state({ x: 0, z: 3, obstacles });
      s.destination = new Vector3(-10, 0, 5);
      s.waypoints = undefined;
      crossBridgeWalk(s);
      expect(walkUntilDone(s, dt)).toBe(true);
      expect(arrived(s, new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0))).toBe(true);
    }
  });

  it('an obstacle between the child and the mouth is steered around, not walked into forever', () => {
    const obstacles = realObstacles();
    // A tree right on the straight line from (0, 0) to the west mouth (3, 0).
    const blocked = [...obstacles, { x: 1.5, z: 0, radius: 0.5 }];
    for (const dt of [1 / 20, 1 / 30, 1 / 60, 1 / 120]) {
      const s = state({ x: 0, z: 0, obstacles: blocked });
      crossBridgeWalk(s);
      expect(walkUntilDone(s, dt)).toBe(true);
      expect(arrived(s, new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0))).toBe(true);
    }
  });

  it('every point within the show radius reaches the far bank at all 4 timesteps (grid step 1, both banks)', {
    timeout: 120_000,
  }, () => {
    const obstacles = realObstacles();
    const walkable = (x: number, z: number): boolean =>
      !obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.radius + 0.35 + 0.1);
    const grid: { x: number; z: number }[] = [];
    for (let x = 3 - CROSS_BRIDGE_RADIUS; x <= 3 + CROSS_BRIDGE_RADIUS; x += 1) {
      for (let z = -CROSS_BRIDGE_RADIUS; z <= CROSS_BRIDGE_RADIUS; z += 1) {
        if (!onRiverBank(x)) continue;
        if (Math.hypot(x - 3, z) >= CROSS_BRIDGE_RADIUS) continue;
        if (!walkable(x, z)) continue;
        grid.push({ x, z });
      }
    }
    for (let x = 11 - CROSS_BRIDGE_RADIUS; x <= 11 + CROSS_BRIDGE_RADIUS; x += 1) {
      for (let z = -CROSS_BRIDGE_RADIUS; z <= CROSS_BRIDGE_RADIUS; z += 1) {
        if (!onRiverBank(x)) continue;
        if (Math.hypot(x - 11, z) >= CROSS_BRIDGE_RADIUS) continue;
        if (!walkable(x, z)) continue;
        grid.push({ x, z });
      }
    }
    const failed: string[] = [];
    for (const dt of [1 / 20, 1 / 30, 1 / 60, 1 / 120]) {
      for (const p of grid) {
        const s = state({ x: p.x, z: p.z, obstacles });
        crossBridgeWalk(s);
        if (s.destination === undefined) {
          failed.push(`dt=${dt} (${p.x},${p.z}) no route`);
          continue;
        }
        const target = crossBridgeDestination(p);
        const ended = walkUntilDone(s, dt);
        if (!ended || !arrived(s, target)) {
          failed.push(
            `dt=${dt} (${p.x},${p.z}) ended=${ended} at (${s.player.position.x.toFixed(2)},${s.player.position.z.toFixed(2)})`,
          );
        }
      }
    }
    expect(failed).toEqual([]);
  });
});
