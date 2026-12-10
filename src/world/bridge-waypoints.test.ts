// Bridge waypoints for tap-to-move across the river: when the bridge is done and
// the tapped point stands on the far bank, the walk goes via the bridge mouths
// (2-3 points, no general pathfinding). Anything else walks straight, as before.

import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bridgeWaypoints } from './bridge-waypoints';

const westBank = { x: -6, z: 6 };
const eastBank = { x: 20, z: 6 };
const mouthWest = new Vector3(3, 0, 0);
const mouthEast = new Vector3(11, 0, 0);

describe('bridgeWaypoints', () => {
  it('routes west bank to far bank via both bridge mouths', () => {
    expect(bridgeWaypoints(westBank, eastBank, 6)).toEqual([
      mouthWest,
      mouthEast,
      new Vector3(20, 0, 6),
    ]);
  });

  it('routes east bank back to the west bank via both bridge mouths', () => {
    expect(bridgeWaypoints(eastBank, westBank, 6)).toEqual([
      mouthEast,
      mouthWest,
      new Vector3(-6, 0, 6),
    ]);
  });

  it('walks straight when the bridge is not done', () => {
    expect(bridgeWaypoints(westBank, eastBank, 5)).toBeUndefined();
    expect(bridgeWaypoints(westBank, eastBank, 0)).toBeUndefined();
  });

  it('walks straight when the tapped point is on the same bank', () => {
    expect(bridgeWaypoints(westBank, { x: 0, z: -10 }, 6)).toBeUndefined();
    expect(bridgeWaypoints(eastBank, { x: 30, z: -10 }, 6)).toBeUndefined();
  });

  it('walks straight to a point on the bridge itself', () => {
    expect(bridgeWaypoints(westBank, { x: 7, z: 0 }, 6)).toBeUndefined();
  });

  it('routes from the bridge itself via the far mouth only', () => {
    expect(bridgeWaypoints({ x: 7, z: 0 }, eastBank, 6)).toEqual([
      mouthEast,
      new Vector3(20, 0, 6),
    ]);
    expect(bridgeWaypoints({ x: 7, z: 0 }, westBank, 6)).toEqual([
      mouthWest,
      new Vector3(-6, 0, 6),
    ]);
  });

  it('does not walk back to its own mouth when already past it', () => {
    // Standing just past the west mouth (in the river band, on the deck):
    // straight to the far mouth, not back to (3, 0) first.
    expect(bridgeWaypoints({ x: 3.8, z: 0 }, eastBank, 6)).toEqual([
      mouthEast,
      new Vector3(20, 0, 6),
    ]);
    // Standing just past the east mouth, heading west: straight to (3, 0).
    expect(bridgeWaypoints({ x: 10.2, z: 0 }, westBank, 6)).toEqual([
      mouthWest,
      new Vector3(-6, 0, 6),
    ]);
  });
});
