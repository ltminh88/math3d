// The "stuck in the river" verdict for the bridge hint: is the child pushing
// into the river and getting nowhere, so VLM should point at the bridge.
// The detour around an obstacle and the reroute progress guard live in
// river-detour.ts.
import { BRIDGE_SEGMENTS, RIVER } from '../config/world-constants';

/**
 * A push counts as stuck when it advances less than this fraction of the
 * attempted step — a push up to ~23° off straight into the river. A more
 * angled push slides along the bank towards the bridge instead (and reaches
 * it by itself), so it is not stuck.
 */
export const STUCK_PROGRESS_RATIO = 0.15;

/** The push must point at the river at least this strongly to count. */
const TOWARD_RIVER_MIN = 0.5;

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
