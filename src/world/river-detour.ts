// The local detour around a circular obstacle and the progress guard for a
// bridge reroute, split out of river-stuck (which keeps only the "stuck in
// the river" verdict). The detour steers a reroute leg around VLM without
// general pathfinding; the guard ends a walk that is truly going nowhere.
import { Vector3 } from 'three';
import type { ObstacleCircle } from './world-build-context';

/** How far outside a blocking circle a detour point stands. */
const DETOUR_MARGIN = 0.1;

/** How far the player must move (game units) inside the progress window to
 * count as moving. A walk wedged in an obstacle's shadow crawls ~0.0003 in
 * 2 s, so it stops; a real slide along an obstacle moves far more. */
const PROGRESS_EPS = 0.01;

/** The same radius on a leg with waypoints after it (the walk to a bridge
 * mouth): the child can oscillate 0.1–0.3 around a gate post at dt 0.05, so
 * the guard still ends it after 2 s. The final leg keeps the tight radius,
 * so it never stops sooner than a plain tap on main. */
const PROGRESS_EPS_NON_FINAL = 0.5;

/** Simulated seconds without moving more than PROGRESS_EPS before a walk ends. */
const PROGRESS_STALE_SECONDS = 2;

/** Progress guard: the leg target this tracker follows, the player's
 * position when it last moved more than PROGRESS_EPS, and simulated seconds
 * since then. Reset when the target changes. */
export interface WalkProgress {
  target: Vector3;
  x: number;
  z: number;
  staleSeconds: number;
}

/** The walk state a reroute update touches (a slice of the player-control state). */
export interface RerouteState {
  destination: Vector3 | undefined;
  waypoints?: Vector3[];
  detour?: Vector3;
  obstacles: readonly ObstacleCircle[];
  player: { position: Vector3 };
  walkProgress?: WalkProgress;
}

function clearReroute(state: RerouteState): void {
  state.destination = undefined;
  state.waypoints = undefined;
  state.detour = undefined;
  state.walkProgress = undefined;
}

/**
 * After a step on a reroute leg: stop only when the walk moved nothing at all
 * (both axes blocked — as a plain tap stops on main), otherwise steer around
 * a circular obstacle on the direct walk to the leg target, and drop the
 * detour as soon as the direct walk is clear again. Recomputed every step, so
 * it follows the player around the obstacle instead of waiting for a wedge.
 * The final leg (no waypoints left) walks straight to the tap, exactly like a
 * plain tap on main — no detour. A detour there orbits forever when the tap
 * sits inside an obstacle's clearance: arrival is blocked while a detour
 * stands, and the sidestep flips sides every step. A leg target no detour
 * can ever reach (inside an obstacle's collision circle, past the 0.2
 * arrival window) ends the walk instead of orbiting. And a leg must keep
 * moving: a walk sliding in an obstacle's shadow crawls without ever
 * arriving, so it ends after 2 s without moving more than PROGRESS_EPS.
 * The guard measures the player's position, not the distance to the target —
 * a slow slide toward the target is still moving, so the final leg never
 * stops sooner than a plain tap on main would.
 */
export function updateReroute(
  state: RerouteState,
  moved: boolean,
  playerRadius: number,
  dt: number,
): void {
  if (state.waypoints === undefined) return;
  if (!moved) {
    clearReroute(state);
    return;
  }
  if (!state.destination) return;
  const p = state.player.position;
  const target = state.destination;
  const prog = state.walkProgress;
  // A leg with waypoints after it tolerates the 0.1–0.3 gate-post oscillation;
  // the final leg keeps the tight radius so it never stops sooner than main.
  const eps = state.waypoints.length === 0 ? PROGRESS_EPS : PROGRESS_EPS_NON_FINAL;
  if (!prog || prog.target !== target) {
    state.walkProgress = { target, x: p.x, z: p.z, staleSeconds: 0 };
  } else if (Math.hypot(p.x - prog.x, p.z - prog.z) > eps) {
    prog.x = p.x;
    prog.z = p.z;
    prog.staleSeconds = 0;
  } else {
    prog.staleSeconds += dt;
    if (prog.staleSeconds >= PROGRESS_STALE_SECONDS) {
      clearReroute(state);
      return;
    }
  }
  if (state.waypoints.length === 0) {
    state.detour = undefined;
    return;
  }
  const unreachable = state.obstacles.some(
    (o) => Math.hypot(target.x - o.x, target.z - o.z) < o.radius + playerRadius - 0.2,
  );
  if (unreachable) {
    clearReroute(state);
    return;
  }
  state.detour = tangentDetour(state.obstacles, { x: p.x, z: p.z }, target, playerRadius);
}

/** Distance from a point to a segment, with the nearest point's parameter. */
function segmentDistance(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): { distance: number; t: number } {
  const abx = bx - ax;
  const abz = bz - az;
  const len2 = abx * abx + abz * abz;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / len2));
  const cx = ax + abx * t;
  const cz = az + abz * t;
  return { distance: Math.hypot(px - cx, pz - cz), t };
}

/**
 * The first circular obstacle the straight walk from `from` to `to` would
 * run into, nearest first (true radius: obstacle + player). Undefined when
 * the way is clear of every circle.
 */
export function blockingCircle(
  obstacles: readonly ObstacleCircle[],
  from: { x: number; z: number },
  to: { x: number; z: number },
  playerRadius: number,
): ObstacleCircle | undefined {
  let best: ObstacleCircle | undefined;
  let bestT = Number.POSITIVE_INFINITY;
  for (const o of obstacles) {
    const clearance = o.radius + playerRadius;
    const { distance, t } = segmentDistance(o.x, o.z, from.x, from.z, to.x, to.z);
    if (distance < clearance && t < bestT) {
      best = o;
      bestT = t;
    }
  }
  return best;
}

/**
 * A waypoint around the blocking circle on the way from `from` to `to`: the
 * tangent point from the player to the circle, on the side toward the
 * destination (the tangent line touches the circle at exactly that point, so
 * the walk there stays outside it). Undefined when nothing blocks the way.
 */
export function tangentDetour(
  obstacles: readonly ObstacleCircle[],
  from: { x: number; z: number },
  to: { x: number; z: number },
  playerRadius: number,
): Vector3 | undefined {
  const o = blockingCircle(obstacles, from, to, playerRadius);
  if (!o) return undefined;
  const clearance = o.radius + playerRadius + DETOUR_MARGIN;
  const dx = o.x - from.x;
  const dz = o.z - from.z;
  const d = Math.hypot(dx, dz);
  if (d <= clearance) {
    // Already on the circle's clearance: no tangent exists, so steer along
    // the circle's surface toward the destination instead.
    if (d === 0) return new Vector3(to.x, 0, to.z);
    const nx = -dx / d;
    const nz = -dz / d;
    const tx = -nz;
    const tz = nx;
    const toward = tx * (to.x - from.x) + tz * (to.z - from.z) >= 0 ? 1 : -1;
    return new Vector3(from.x + toward * tx * 0.5, 0, from.z + toward * tz * 0.5);
  }
  // The triangle player-centre-tangent point is right-angled at the tangent
  // point, so the angle between the line to the centre and the line to a
  // tangent point is asin(R / d).
  const phi = Math.atan2(dz, dx);
  const beta = Math.asin(clearance / d);
  const len = Math.sqrt(d * d - clearance * clearance);
  const candidates = [phi + beta, phi - beta].map(
    (a) => new Vector3(from.x + len * Math.cos(a), 0, from.z + len * Math.sin(a)),
  );
  candidates.sort(
    (a, b) => Math.hypot(a.x - to.x, a.z - to.z) - Math.hypot(b.x - to.x, b.z - to.z),
  );
  return candidates[0];
}
