// Player movement: keyboard (WASD / arrows) plus joystick relative to the camera yaw, or walking
// to a tapped destination; axis-separated collision against the banks, river and obstacles;
// jump with gravity; leg swing. Speed 6.5 u/s, jump velocity 6.5, gravity 18.
import type { Object3D, Vector3 } from 'three';
import { BRIDGE_SEGMENTS, RIVER, WALKABLE_BOUNDS } from '../config/world-constants';
import { bridgeWaypoints } from './bridge-waypoints';
import type { ObstacleCircle } from './world-build-context';

const WALK_SPEED = 6.5;
/**
 * A push counts as stuck when it advances less than this fraction of the
 * attempted step in the pushed direction — a push up to ~23° off the straight
 * line into the river. A more angled push slides along the bank towards the
 * bridge instead (and reaches it by itself), so it is not stuck.
 */
const STUCK_PROGRESS_RATIO = 0.15;
const JUMP_VELOCITY = 6.5;
const GRAVITY = 18;
const PLAYER_RADIUS = 0.35;

export interface JoystickVector {
  x: number;
  y: number;
}

/** World fields the controller reads and writes (the world object itself satisfies this). */
export interface PlayerControlState {
  readonly player: Object3D;
  readonly legs: readonly Object3D[];
  readonly keys: ReadonlySet<string>;
  readonly joystick: JoystickVector;
  readonly obstacles: readonly ObstacleCircle[];
  readonly bridgeCount: number;
  /** Camera yaw (radians): keyboard/joystick input is relative to it. */
  readonly yaw: number;
  /** Seconds since start, drives the leg swing. */
  readonly time: number;
  destination: Vector3 | undefined;
  /** Queued tap-to-move stops after `destination` (bridge mouths, then the tap). */
  waypoints?: Vector3[];
  /** True this frame when a key/joystick push into the river cannot move the player. */
  riverStuck?: boolean;
  jumpVelocity: number;
}

/** Standing height: on the finished bridge deck 0.36, otherwise the ground. */
export function floorHeight(state: Pick<PlayerControlState, 'player' | 'bridgeCount'>): number {
  const { x, z } = state.player.position;
  if (state.bridgeCount === BRIDGE_SEGMENTS && x >= 4 && x <= 10 && Math.abs(z) < 1.4) {
    return 0.36;
  }
  return 0;
}

/** Starts a jump when standing; returns whether it did. */
export function tryJump(state: PlayerControlState): boolean {
  if (state.player.position.y > floorHeight(state) + 0.01) {
    return false;
  }
  state.jumpVelocity = JUMP_VELOCITY;
  return true;
}

/** Walkable test: inside the banks, the river only on the finished bridge (|z| < 1.25). */
export function canMoveTo(state: PlayerControlState, x: number, z: number): boolean {
  const bounds = WALKABLE_BOUNDS;
  const margin = bounds.margin;
  if (
    x < bounds.west.minX + margin ||
    x > bounds.east.maxX - margin ||
    z < bounds.minZ + margin ||
    z > bounds.maxZ - margin ||
    (x > RIVER.riverMin - 0.3 &&
      x < RIVER.riverMax + 0.3 &&
      (state.bridgeCount < BRIDGE_SEGMENTS || Math.abs(z) > 1.25))
  ) {
    return false;
  }
  return !state.obstacles.some(
    (o) =>
      Math.abs(x - o.x) < o.radius + PLAYER_RADIUS &&
      Math.hypot(x - o.x, z - o.z) < o.radius + PLAYER_RADIUS,
  );
}

function keyAxis(keys: ReadonlySet<string>, positive: string[], negative: string[]): number {
  return (
    (positive.some((key) => keys.has(key)) ? 1 : 0) -
    (negative.some((key) => keys.has(key)) ? 1 : 0)
  );
}

/** True when one step in (dx, dz) would land in the river band outside the bridge. */
function pushingIntoRiver(state: PlayerControlState, dx: number, dz: number): boolean {
  if (state.bridgeCount !== BRIDGE_SEGMENTS) return false;
  const aheadX = state.player.position.x + dx * 0.5;
  const aheadZ = state.player.position.z + dz * 0.5;
  return aheadX > RIVER.riverMin - 0.3 && aheadX < RIVER.riverMax + 0.3 && Math.abs(aheadZ) > 1.25;
}

/** Advances the player by `dt` seconds. */
export function stepPlayer(state: PlayerControlState, dt: number): void {
  const player = state.player;
  state.riverStuck = false;
  const inputX = keyAxis(state.keys, ['d', 'arrowright'], ['a', 'arrowleft']) + state.joystick.x;
  const inputZ = keyAxis(state.keys, ['s', 'arrowdown'], ['w', 'arrowup']) + state.joystick.y;
  const inputDriven = inputX !== 0 || inputZ !== 0;
  let dx = inputX * Math.cos(state.yaw) + inputZ * Math.sin(state.yaw);
  let dz = -inputX * Math.sin(state.yaw) + inputZ * Math.cos(state.yaw);
  if (inputDriven) {
    state.destination = undefined;
    state.waypoints = undefined;
  } else if (state.destination) {
    dx = state.destination.x - player.position.x;
    dz = state.destination.z - player.position.z;
    if (Math.hypot(dx, dz) < 0.2) {
      state.destination = state.waypoints?.shift();
      if (state.destination) {
        dx = state.destination.x - player.position.x;
        dz = state.destination.z - player.position.z;
      } else {
        dx = dz = 0;
      }
    }
  }
  const length = Math.hypot(dx, dz);
  if (length > 0.05) {
    dx /= length;
    dz /= length;
    // A step that changes nothing means the walk is blocked: the axis-separated
    // walk reports "moved" when the free axis has a zero-length step, so only
    // the position tells the truth.
    const riverAhead = inputDriven && pushingIntoRiver(state, dx, dz);
    const beforeX = player.position.x;
    const beforeZ = player.position.z;
    const step = WALK_SPEED * dt;
    walk(state, dx, dz, step);
    // Stuck means almost no progress in the pushed direction, measured as a
    // fraction of the attempted step so the verdict does not depend on the
    // frame rate: the same push gives the same answer at 120, 60 and 20 Hz.
    // A zero-length frame (dt = 0, e.g. World.resume or the first frame)
    // attempted no step, so it judges nothing and clears nothing.
    if (step > 0) {
      const progress = (player.position.x - beforeX) * dx + (player.position.z - beforeZ) * dz;
      const stuck = progress / step < STUCK_PROGRESS_RATIO;
      if (stuck) {
        if (riverAhead) state.riverStuck = true;
        // Only a reroute stops when it cannot move: a bridge reroute in
        // progress, or a walk whose destination stands on the far bank with
        // the bridge done. Any other blocked tap keeps its destination and
        // keeps trying, as on main.
        const rerouting = state.waypoints !== undefined && state.waypoints.length > 0;
        const farBank =
          state.destination !== undefined &&
          bridgeWaypoints(player.position, state.destination, state.bridgeCount) !== undefined;
        if (rerouting || farBank) {
          state.destination = undefined;
          state.waypoints = undefined;
        }
      }
    }
  } else {
    for (const leg of state.legs) leg.rotation.x *= 0.8;
  }
  applyGravity(state, dt);
}

function walk(state: PlayerControlState, dx: number, dz: number, step: number): void {
  const player = state.player;
  const nextX = player.position.x + dx * step;
  const nextZ = player.position.z + dz * step;
  let moved = false;
  if (canMoveTo(state, nextX, player.position.z)) {
    player.position.x = nextX;
    moved = true;
  }
  if (canMoveTo(state, player.position.x, nextZ)) {
    player.position.z = nextZ;
    moved = true;
  }
  if (!moved) {
    state.destination = undefined;
  }
  player.rotation.y = Math.atan2(dx, dz);
  state.legs.forEach((leg, index) => {
    leg.rotation.x = Math.sin(state.time * 12 + index * Math.PI) * 0.55;
  });
}

function applyGravity(state: PlayerControlState, dt: number): void {
  const player = state.player;
  const floor = floorHeight(state);
  if (player.position.y > floor || state.jumpVelocity > 0) {
    state.jumpVelocity -= GRAVITY * dt;
    player.position.y = Math.max(floor, player.position.y + state.jumpVelocity * dt);
    if (player.position.y === floor) {
      state.jumpVelocity = 0;
    }
  } else {
    player.position.y = floor;
  }
}
