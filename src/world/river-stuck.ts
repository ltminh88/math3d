// River-stuck verdict and the local detour around a circular obstacle, split
// out of the player controller. The verdict answers "is the child pushing into
// the river and getting nowhere" for the bridge hint; the detour answers how a
// bridge reroute gets around VLM without general pathfinding.
import { Vector3 } from 'three';
import { BRIDGE_SEGMENTS, RIVER } from '../config/world-constants';
import type { ObstacleCircle } from './world-build-context';

/**
 * A push counts as stuck when it advances less than this fraction of the
 * attempted step — a push up to ~23° off straight into the river. A more
 * angled push slides along the bank towards the bridge instead (and reaches
 * it by itself), so it is not stuck.
 */
export const STUCK_PROGRESS_RATIO = 0.15;

/** The push must point at the river at least this strongly to count. */
const TOWARD_RIVER_MIN = 0.5;

/** How far outside a blocking circle a detour point stands. */
const DETOUR_MARGIN = 0.1;

/** The river band, widened by the same 0.3 the collision test uses. */
const BAND_MIN = RIVER.riverMin - 0.3;
const BAND_MAX = RIVER.riverMax + 0.3;

/**
 * True when the river band itself blocks the step along the x-axis: the
 * player stands on a bank and a short probe in the push direction lands in
 * the band outside the bridge deck (|z| > 1.25). A tree on the bank does not
 * count, and neither does standing on the bridge.
 */
export function riverBlocksXStep(bridgeCount: number, x: number, z: number, dx: number): boolean {
  if (bridgeCount !== BRIDGE_SEGMENTS || Math.abs(z) <= 1.25) return false;
  if (x > BAND_MIN && x < BAND_MAX) return false;
  const probeX = x + dx * 0.5;
  return probeX > BAND_MIN && probeX < BAND_MAX;
}

/** The push's component toward the river: east from the west bank, west from the east bank. */
export function towardRiverComponent(x: number, dx: number): number {
  if (x <= BAND_MIN) return dx;
  if (x >= BAND_MAX) return -dx;
  return 0;
}

/**
 * Whether the bridge hint shows this frame. Call only when a step was
 * attempted (step > 0); a zero-length frame has no verdict — its progress
 * ratio is NaN and its |z| cannot change, so the "not approaching" arm would
 * fire on nothing. The hint shows when the river blocks the x-step and the
 * push points at the river, and either the push makes almost no progress
 * (head-on or a slow slide) or the slide carries the player away from the
 * bridge (|z| growing). A slide toward the bridge shows nothing: the child
 * reaches the bridge by sliding, so the hint would only nag.
 */
export function riverStuckVerdict(options: {
  bridgeCount: number;
  x: number;
  z: number;
  dx: number;
  /** Progress in the pushed direction as a fraction of the attempted step. */
  progressRatio: number;
  /** True when this step moved |z| closer to the bridge line (z = 0). */
  zApproaching: boolean;
}): boolean {
  const { bridgeCount, x, z, dx, progressRatio, zApproaching } = options;
  return (
    riverBlocksXStep(bridgeCount, x, z, dx) &&
    towardRiverComponent(x, dx) >= TOWARD_RIVER_MIN &&
    (progressRatio < STUCK_PROGRESS_RATIO || !zApproaching)
  );
}

/** The walk state a reroute update touches (a slice of the player-control state). */
export interface RerouteState {
  destination: Vector3 | undefined;
  waypoints?: Vector3[];
  detour?: Vector3;
  obstacles: readonly ObstacleCircle[];
  player: { position: Vector3 };
  /** Progress guard: the leg target this tracker follows, the best distance to
   * it, and simulated seconds since it improved by at least 0.1. */
  walkProgress?: { target: Vector3; best: number; staleSeconds: number };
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
 * arrival window) ends the walk instead of orbiting. And every leg must keep
 * getting closer to its target: a walk sliding in an obstacle's shadow crawls
 * without ever arriving, so it ends after 2 s without real progress.
 */
export function updateReroute(
  state: RerouteState,
  moved: boolean,
  playerRadius: number,
  dt: number,
): void {
  if (state.waypoints === undefined) return;
  if (!moved) {
    state.destination = undefined;
    state.waypoints = undefined;
    state.detour = undefined;
    state.walkProgress = undefined;
    return;
  }
  if (!state.destination) return;
  const p = state.player.position;
  const target = state.destination;
  const d = Math.hypot(target.x - p.x, target.z - p.z);
  const prog = state.walkProgress;
  if (!prog || prog.target !== target) {
    state.walkProgress = { target, best: d, staleSeconds: 0 };
  } else if (d < prog.best - 0.1) {
    prog.best = d;
    prog.staleSeconds = 0;
  } else {
    prog.staleSeconds += dt;
    if (prog.staleSeconds >= 2) {
      state.destination = undefined;
      state.waypoints = undefined;
      state.detour = undefined;
      state.walkProgress = undefined;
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
    state.destination = undefined;
    state.waypoints = undefined;
    state.detour = undefined;
    state.walkProgress = undefined;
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
