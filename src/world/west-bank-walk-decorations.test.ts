// Tap-to-move from the west bank with the village fully decorated: a guard
// for the walk to the bridge mouth, pinned to what main actually measures.
// All 18 village decorations are placed, each a blocking circle, so the walk
// to the mouth threads a dense cluster. On main, at every frame rate, at
// least 101 of the 118 starts reach the mouth and no walk ever runs forever.
// The 17 starts that stop short are a known set, in three clusters: seven
// in the southwest pocket (the windmill and the dragon statue stand close
// together, their clearance circles overlap, and the gap between them is
// closed — a walk that enters the pocket stops there); eight along the
// south riverbank near the mouth; and two lone ones, one in the north and
// one in the middle. A walk that stops short ends, it does not walk forever.
// The sweep runs on the real obstacle field built headless: the circles from
// the scatter pass, plus the 13 level gates, the shop stall, and the 18
// decorations from the catalog.
import { Group, Mesh, Scene, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVEL_GATES } from '../config/level-gate-config';
import { SHOP_STALL } from '../config/regions';
import { RIVER } from '../config/world-constants';
import { COSMETIC_CATALOG } from '../shop/cosmetic-catalog';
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

/** The bridge mouth on the west bank (the first leg's target). */
const MOUTH_X = RIVER.riverMin - 1;
const MOUTH_Z = 0;

/** A fixed tap on the east bank, so every walk reroutes via the mouth. */
const EAST_TAP = new Vector3(20, 0, 6);

/** Collision circle of a placed decoration (same radius as the applier uses). */
const DECOR_RADIUS = 1.1;

/** The measured floor on main: this many of the 118 starts reach the mouth. */
const MIN_REACHED = 101;

/**
 * The starts that stop short on main, as `x,z` pairs. Three clusters: the
 * southwest pocket around the windmill and dragon statue (seven), the south
 * riverbank near the mouth (eight), and two lone ones in the north and the
 * middle. The guard below pins that no NEW start ever stops short: a fresh
 * stuck point fails, while fewer stuck points still pass.
 */
const KNOWN_SHORT: ReadonlyArray<readonly [number, number]> = [
  // Southwest pocket (windmill and dragon statue, overlapping clearance).
  [-12, -12],
  [-12, -10.5],
  [-10.5, -12],
  [-10.5, -10.5],
  [-9, -12],
  [-9, -10.5],
  [-7.5, -12],
  // South riverbank near the mouth.
  [0, -12],
  [0, -10.5],
  [0, -9],
  [1.5, -12],
  [1.5, -10.5],
  [3, -12],
  [3, -10.5],
  [3, -6],
  // Lone ones: one in the north, one in the middle.
  [-10.5, 12],
  [-6, -6],
];

let cachedObstacles: ObstacleCircle[] | undefined;

/**
 * The real obstacle field, built once: the circles from the scatter pass,
 * plus the 13 level gates (three circles each), the shop stall, and the 18
 * village decorations from the catalog, each a blocking circle at its spot.
 */
function realObstaclesWithDecor(): ObstacleCircle[] {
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
  const decor = COSMETIC_CATALOG.filter((c) => c.slot === 'village-decor' && c.anchor === 'ground');
  expect(decor.length).toBe(18);
  for (const item of decor) {
    const spot = item.spot ?? [-3.6, -4.4];
    ctx.obstacles.push({ x: spot[0], z: spot[1], radius: DECOR_RADIUS });
  }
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

/**
 * Runs a reroute step by step, returning whether the walk ended, the closest
 * the player ever came to the bridge mouth, and where the player stopped. A
 * walk counts as reaching the mouth when it comes within 1 of it: the mouth
 * itself stands clear of every decoration, so that close means standing at
 * the entrance.
 */
function runToMouth(
  s: PlayerControlState,
  dt: number,
  maxSeconds = 60,
): { ended: boolean; closestToMouth: number; endX: number; endZ: number } {
  let closestToMouth = Number.POSITIVE_INFINITY;
  for (let t = 0; t < maxSeconds; t += dt) {
    if (s.destination === undefined) {
      return {
        ended: true,
        closestToMouth,
        endX: s.player.position.x,
        endZ: s.player.position.z,
      };
    }
    closestToMouth = Math.min(
      closestToMouth,
      Math.hypot(s.player.position.x - MOUTH_X, s.player.position.z - MOUTH_Z),
    );
    stepPlayer(s, dt);
  }
  return {
    ended: s.destination === undefined,
    closestToMouth,
    endX: s.player.position.x,
    endZ: s.player.position.z,
  };
}

describe('west-bank walk with all decorations placed', () => {
  beforeEach(stubCanvas);
  afterEach(() => vi.unstubAllGlobals());

  it('at least 101 of 118 starts reach the bridge mouth and none walks forever', {
    timeout: 600_000,
  }, () => {
    const obstacles = realObstaclesWithDecor();
    // A grid of start points over the west bank, skipping any point inside an
    // obstacle's clearance: the child can stand anywhere, so the sweep must
    // cover the village and the approach to the mouth, not just open ground.
    const walkable = (x: number, z: number): boolean =>
      !obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.radius + 0.35 + 0.1);
    const starts: { x: number; z: number }[] = [];
    for (let x = -12; x <= 3; x += 1.5) {
      for (let z = -12; z <= 12; z += 1.5) {
        if (walkable(x, z)) starts.push({ x, z });
      }
    }
    // The 101 floor only means something against this grid size.
    expect(starts.length).toBe(118);
    const perDt: {
      dt: number;
      reached: number;
      ended: number;
      stoppedShort: string[];
      neverEnded: string[];
      notReached: { x: number; z: number }[];
    }[] = [];
    for (const dt of [1 / 20, 1 / 30, 1 / 60, 1 / 120]) {
      let reached = 0;
      let ended = 0;
      const stoppedShort: string[] = [];
      const neverEnded: string[] = [];
      const notReached: { x: number; z: number }[] = [];
      for (const { x, z } of starts) {
        const s = state({ x, z, obstacles });
        rerouteTo(s, EAST_TAP);
        const run = runToMouth(s, dt);
        if (run.ended) {
          ended++;
        } else {
          neverEnded.push(
            `(${x}, ${z}) still walking at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
          );
        }
        if (run.closestToMouth <= 1) {
          reached++;
        } else {
          notReached.push({ x, z });
          stoppedShort.push(
            `(${x}, ${z}) closest ${run.closestToMouth.toFixed(2)} ended at (${run.endX.toFixed(2)}, ${run.endZ.toFixed(2)})`,
          );
        }
      }
      perDt.push({ dt, reached, ended, stoppedShort, neverEnded, notReached });
    }
    // No walk may run forever, at any frame rate.
    for (const { dt, ended, neverEnded } of perDt) {
      expect(ended, `dt ${dt}: walks that never ended: ${neverEnded.join('; ')}`).toBe(
        starts.length,
      );
    }
    // At least the measured floor reaches the mouth, at every frame rate.
    const summary = perDt
      .map(
        ({ dt, reached, stoppedShort }) =>
          `dt ${dt}: reached ${reached}/${starts.length}; stopped short: ${stoppedShort.slice(0, 5).join('; ')}`,
      )
      .join('\n');
    for (const { dt, reached } of perDt) {
      expect(
        reached,
        `dt ${dt}: fewer than ${MIN_REACHED} starts reached the mouth:\n${summary}`,
      ).toBeGreaterThanOrEqual(MIN_REACHED);
    }
    // Every start that stops short must be one of the known 17, at every
    // frame rate: a new stuck point fails the guard, fewer stuck points pass.
    const knownKeys = new Set(KNOWN_SHORT.map(([x, z]) => `${x},${z}`));
    for (const { dt, notReached } of perDt) {
      const fresh = notReached.filter(({ x, z }) => !knownKeys.has(`${x},${z}`));
      expect(
        fresh,
        `dt ${dt}: new stuck starts (not among the known 17): ${fresh
          .map(({ x, z }) => `(${x}, ${z})`)
          .join('; ')}`,
      ).toEqual([]);
    }
  });
});
