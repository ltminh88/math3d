// Bridge waypoints for tap-to-move across the river: when the bridge is done and
// the tapped point stands on the far bank, the walk goes via the bridge mouths
// (2-3 points, no general pathfinding). Anything else walks straight, as before.
import { Vector3 } from 'three';
import { BRIDGE_SEGMENTS, RIVER } from '../config/world-constants';

/** Bridge mouths: just outside the river band, on the bridge line (z = 0). */
export const BRIDGE_MOUTH_WEST = RIVER.riverMin - 1;
export const BRIDGE_MOUTH_EAST = RIVER.riverMax + 1;

/** East-bank landing for the "Qua cầu" button: just past the east mouth, so the
 * walk ends clearly on the east bank (x > 12, the quest's crossing check). */
export const CROSS_BRIDGE_TARGET_X = BRIDGE_MOUTH_EAST + 2;

type Point = Pick<Vector3, 'x' | 'z'>;

/**
 * Waypoints from `from` to `to` when the bridge is done and the two points stand
 * on opposite banks: mouth on the walker's bank, mouth on the far bank, then the
 * tapped point. A player already on the bridge (in the river band) goes via the
 * far mouth only — never back to the mouth behind them. Undefined otherwise
 * (bridge unfinished, same bank, or a point on the bridge itself — those walk
 * straight).
 */
export function bridgeWaypoints(
  from: Point,
  to: Point,
  bridgeCount: number,
): Vector3[] | undefined {
  if (bridgeCount !== BRIDGE_SEGMENTS) return undefined;
  // Banks are outside the river band (widened by the 0.3 the collision test uses).
  const fromWest = from.x <= RIVER.riverMin - 0.3;
  const fromEast = from.x >= RIVER.riverMax + 0.3;
  const toWest = to.x <= RIVER.riverMin - 0.3;
  const toEast = to.x >= RIVER.riverMax + 0.3;
  const onBridge = !fromWest && !fromEast;
  if (onBridge) {
    if (toEast) return [new Vector3(BRIDGE_MOUTH_EAST, 0, 0), new Vector3(to.x, 0, to.z)];
    if (toWest) return [new Vector3(BRIDGE_MOUTH_WEST, 0, 0), new Vector3(to.x, 0, to.z)];
    return undefined;
  }
  if (fromWest && toEast) {
    return [
      new Vector3(BRIDGE_MOUTH_WEST, 0, 0),
      new Vector3(BRIDGE_MOUTH_EAST, 0, 0),
      new Vector3(to.x, 0, to.z),
    ];
  }
  if (fromEast && toWest) {
    return [
      new Vector3(BRIDGE_MOUTH_EAST, 0, 0),
      new Vector3(BRIDGE_MOUTH_WEST, 0, 0),
      new Vector3(to.x, 0, to.z),
    ];
  }
  return undefined;
}
