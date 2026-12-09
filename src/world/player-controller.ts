// Player movement: keyboard (WASD / arrows) plus joystick relative to the camera yaw, or walking
// to a tapped destination; axis-separated collision against the banks, river and obstacles;
// jump with gravity; leg swing. Speed 6.5 u/s, jump velocity 6.5, gravity 18.
import type { Object3D, Vector3 } from 'three';
import { BRIDGE_SEGMENTS, RIVER, WALKABLE_BOUNDS } from '../config/world-constants';
import { riverStuckVerdict, updateReroute } from './river-stuck';
import type { ObstacleCircle } from './world-build-context';

const WALK_SPEED = 6.5;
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
  /** Steering point around a circle on the way to `destination` (not a leg target). */
  detour?: Vector3;
  /** Progress guard for a reroute leg: the leg target, the best distance to
   * it, and simulated seconds since it improved. Reset when the target changes. */
  walkProgress?: { target: Vector3; best: number; staleSeconds: number };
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
    state.detour = undefined;
    state.walkProgress = undefined;
  } else {
    // A reached detour is dropped; the walk resumes to the leg target.
    if (
      state.detour &&
      Math.hypot(state.detour.x - player.position.x, state.detour.z - player.position.z) < 0.2
    ) {
      state.detour = undefined;
    }
    const target = state.destination ? (state.detour ?? state.destination) : undefined;
    if (target) {
      dx = target.x - player.position.x;
      dz = target.z - player.position.z;
      if (!state.detour && Math.hypot(dx, dz) < 0.2) {
        state.destination = state.waypoints?.shift();
        if (state.destination) {
          dx = state.destination.x - player.position.x;
          dz = state.destination.z - player.position.z;
        } else {
          dx = dz = 0;
        }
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
    const beforeX = player.position.x;
    const beforeZ = player.position.z;
    const step = WALK_SPEED * dt;
    walk(state, dx, dz, step);
    // A zero-length frame (dt = 0, e.g. World.resume or the first frame)
    // attempted no step, so it judges nothing and clears nothing.
    if (step > 0) {
      const progress = (player.position.x - beforeX) * dx + (player.position.z - beforeZ) * dz;
      const progressRatio = progress / step;
      const moved = player.position.x !== beforeX || player.position.z !== beforeZ;
      const zApproaching = Math.abs(player.position.z) < Math.abs(beforeZ);
      if (inputDriven) {
        state.riverStuck = riverStuckVerdict({
          bridgeCount: state.bridgeCount,
          x: beforeX,
          z: beforeZ,
          dx,
          progressRatio,
          zApproaching,
        });
      }
      // A reroute never gives up sooner than a plain tap: it keeps sliding
      // around an obstacle like main, and only stops when the walk moves
      // nothing at all (both axes blocked).
      updateReroute(state, moved, PLAYER_RADIUS, dt);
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
