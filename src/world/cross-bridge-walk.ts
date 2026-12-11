// The "Qua cầu" walk: from either bank (or the bridge itself) to the far bank,
// via the bridge mouths — the same routing as a far-bank tap, no new pathfinding.
// The button shows near a bridge mouth (src/ui/cross-bridge-button.ts); this
// module only moves the player once it is pressed.
import { Vector3 } from 'three';
import { RIVER } from '../config/world-constants';
import { BRIDGE_MOUTH_EAST, BRIDGE_MOUTH_WEST, bridgeWaypoints } from './bridge-waypoints';
import type { WalkProgress } from './river-detour';

/**
 * Show radius of the "Qua cầu" target, measured: a grid of 201 points within
 * 8 of either mouth (both banks, step 1) reaches the far bank at all four
 * timesteps (1/20, 1/30, 1/60, 1/120), 0 walk-forever. The spawn (-6, 6) is
 * 10.8 from the west mouth, so the button never shows there.
 */
export const CROSS_BRIDGE_RADIUS = 8;

/** A bank ends this far before the water: closer to the river the player is on the bridge
 * deck or over the water, and the walk sweep proves arrival only from bank starts. */
const BANK_EDGE = 0.3;

/** True while `x` is on the west or the east bank (not on the bridge, not over the water). */
export function onRiverBank(x: number): boolean {
  return x <= RIVER.riverMin - BANK_EDGE || x >= RIVER.riverMax + BANK_EDGE;
}

/** Landing past a mouth, a few steps onto the bank (the quest's crossing
 * check is x > 12 east; the west mirror is x < 2). */
export const CROSS_BRIDGE_TARGET_EAST_X = BRIDGE_MOUTH_EAST + 2;
export const CROSS_BRIDGE_TARGET_WEST_X = BRIDGE_MOUTH_WEST - 2;

/**
 * The far-bank landing for a press from `from`: east when west of the
 * river's midpoint, west otherwise (on the bridge, keep going the way the
 * player has already come).
 */
export function crossBridgeDestination(from: { x: number; z: number }): Vector3 {
  const midX = (RIVER.riverMin + RIVER.riverMax) / 2;
  return from.x < midX
    ? new Vector3(CROSS_BRIDGE_TARGET_EAST_X, 0, 0)
    : new Vector3(CROSS_BRIDGE_TARGET_WEST_X, 0, 0);
}

/** Waypoints for a "Qua cầu" press from `from`, or undefined when the bridge
 * is unfinished or no route exists. */
export function crossBridgeWaypoints(
  from: { x: number; z: number },
  bridgeCount: number,
): Vector3[] | undefined {
  return bridgeWaypoints(from, crossBridgeDestination(from), bridgeCount);
}

/** Minimal world surface the walk needs (the World class and the test
 * PlayerControlState both satisfy it; the walk fields are optional there). */
export interface CrossBridgeWalker {
  readonly player: { readonly position: Vector3 };
  readonly bridgeCount: number;
  destination?: Vector3 | undefined;
  waypoints?: Vector3[] | undefined;
  detour?: Vector3 | undefined;
  walkProgress?: WalkProgress | undefined;
}

/** Starts the "Qua cầu" walk on `world` (a no-op when it cannot start). */
export function crossBridgeWalk(world: CrossBridgeWalker): void {
  const waypoints = crossBridgeWaypoints(world.player.position, world.bridgeCount);
  if (!waypoints) return;
  world.detour = world.walkProgress = undefined;
  world.destination = waypoints[0];
  world.waypoints = waypoints.slice(1);
}
