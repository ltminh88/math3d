// Bridge waypoints for tap-to-move across the river: when the bridge is done and
// the tapped point stands on the far bank, the walk goes via the bridge mouths
// (2-3 points, no general pathfinding). Anything else walks straight, as before.
import { Vector3 } from 'three';
import { BRIDGE_SEGMENTS, RIVER } from '../config/world-constants';

/** Bridge mouths: just outside the river band, on the bridge line (z = 0). */
const BRIDGE_MOUTH_WEST = RIVER.riverMin - 1;
const BRIDGE_MOUTH_EAST = RIVER.riverMax + 1;

type Point = Pick<Vector3, 'x' | 'z'>;

/**
 * Waypoints from `from` to `to` when the bridge is done and the two points stand
 * on opposite banks: mouth on the walker's bank, mouth on the far bank, then the
 * tapped point. Undefined otherwise (bridge unfinished, same bank, or a point on
 * the bridge itself — those walk straight).
 */
export function bridgeWaypoints(
  from: Point,
  to: Point,
  bridgeCount: number,
): Vector3[] | undefined {
  if (bridgeCount !== BRIDGE_SEGMENTS) return undefined;
  const fromWest = from.x < RIVER.riverMin;
  const fromEast = from.x > RIVER.riverMax;
  const toWest = to.x < RIVER.riverMin;
  const toEast = to.x > RIVER.riverMax;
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
