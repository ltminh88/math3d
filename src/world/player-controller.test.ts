// Player movement: the river-bank cases — a keyboard push into the river flags
// riverStuck (the UI hints at the bridge), tap-to-move waypoints advance on
// arrival, a stuck reroute clears, and a stuck same-bank tap keeps trying.
import { Group, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bridgeWaypoints } from './bridge-waypoints';
import { type PlayerControlState, stepPlayer } from './player-controller';

/** Runs the player for up to `maxSeconds` (simulated) and returns the distance left to `to`. */
function walkTo(s: PlayerControlState, to: Vector3, dt: number, maxSeconds = 60): number {
  for (let t = 0; t < maxSeconds; t += dt) {
    if (Math.hypot(s.player.position.x - to.x, s.player.position.z - to.z) < 0.3) {
      return Math.hypot(s.player.position.x - to.x, s.player.position.z - to.z);
    }
    stepPlayer(s, dt);
  }
  return Math.hypot(s.player.position.x - to.x, s.player.position.z - to.z);
}

/** A reroute to the far bank from `from`, the way moveToScreen builds it. */
function rerouteTo(s: PlayerControlState, to: Vector3): void {
  const wps = bridgeWaypoints(s.player.position, to, s.bridgeCount);
  if (!wps) throw new Error('no reroute for this tap');
  s.destination = wps[0];
  s.waypoints = wps.slice(1);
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

describe('stepPlayer at the river', () => {
  it('flags riverStuck when a key push into the river cannot move the player', () => {
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['d']) });
    stepPlayer(s, 0.1);
    expect(s.player.position.x).toBeCloseTo(3.5, 6);
    expect(s.riverStuck).toBe(true);
  });

  it('flags riverStuck even with a sideways drift from an inexact camera yaw', () => {
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['d']), yaw: 0.018 });
    stepPlayer(s, 0.1);
    expect(s.player.position.x).toBeCloseTo(3.5, 6);
    expect(s.riverStuck).toBe(true);
  });

  it('does not flag riverStuck when the bridge is not done', () => {
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['d']), bridgeCount: 0 });
    stepPlayer(s, 0.1);
    expect(s.riverStuck).toBe(false);
  });

  it('does not flag riverStuck when the push walks away from the river', () => {
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['a']) });
    stepPlayer(s, 0.1);
    expect(s.player.position.x).toBeLessThan(3.5);
    expect(s.riverStuck).toBe(false);
  });

  it('does not flag riverStuck for a tap-to-move that stops at the bank', () => {
    const s = state({
      x: 3.5,
      z: 6.2,
      destination: new Vector3(20, 0, 6.2),
    });
    stepPlayer(s, 0.1);
    expect(s.riverStuck).toBe(false);
  });

  it('advances to the next waypoint on arrival', () => {
    const s = state({
      x: 3,
      z: 0.1,
      destination: new Vector3(3, 0, 0),
      waypoints: [new Vector3(11, 0, 0), new Vector3(20, 0, 6)],
    });
    stepPlayer(s, 0.1);
    expect(s.destination).toEqual(new Vector3(11, 0, 0));
    expect(s.waypoints).toEqual([new Vector3(20, 0, 6)]);
  });

  it('clears the destination and the waypoints when the walk is truly stuck', () => {
    const s = state({
      x: 3.5,
      z: 6.2,
      destination: new Vector3(20, 0, 6.2),
      waypoints: [new Vector3(30, 0, 6.2)],
    });
    stepPlayer(s, 0.1);
    expect(s.player.position.x).toBeCloseTo(3.5, 6);
    expect(s.destination).toBeUndefined();
    expect(s.waypoints).toBeUndefined();
  });

  it('keeps the destination when a same-bank tap is blocked by an obstacle', () => {
    const s = state({
      x: 1,
      z: 6,
      obstacles: [{ x: 2, z: 6, radius: 0.5 }],
      destination: new Vector3(3, 0, 6),
    });
    stepPlayer(s, 0.1);
    expect(s.player.position.x).toBeCloseTo(1, 6);
    expect(s.destination).toEqual(new Vector3(3, 0, 6));
    expect(s.riverStuck).toBe(false);
  });

  it('does not clear the reroute on a zero-length frame', () => {
    const s = state({
      x: 3.5,
      z: 6.2,
      destination: new Vector3(3, 0, 0),
      waypoints: [new Vector3(11, 0, 0), new Vector3(20, 0, 6.2)],
    });
    stepPlayer(s, 1 / 60);
    stepPlayer(s, 0);
    expect(s.destination).toEqual(new Vector3(3, 0, 0));
    expect(s.waypoints).toEqual([new Vector3(11, 0, 0), new Vector3(20, 0, 6.2)]);
  });

  it('does not flag riverStuck on a zero-length frame while pushing into the river', () => {
    // A dt = 0 frame attempted no step, so it must judge nothing: without the
    // guard the no-progress frame reads as stuck and the hint fires.
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['d']) });
    stepPlayer(s, 0);
    expect(s.riverStuck).toBe(false);
  });
});

describe('riverStuck: only the river, only toward it', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it(`does not flag on the bridge, pushing sideways, at dt ${dt}`, () => {
      const s = state({ x: 7, z: 1, joystick: { x: 0, y: 1 } });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
    it(`does not flag on the bridge, pushing sideways the other way, at dt ${dt}`, () => {
      const s = state({ x: 7, z: -1, joystick: { x: 0, y: -1 } });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
    it(`does not flag when a tree blocks a walk along the bank, at dt ${dt}`, () => {
      const s = state({
        x: 3.68,
        z: 5,
        obstacles: [{ x: 3.6, z: 6, radius: 0.5 }],
        joystick: { x: 0.1, y: 1 },
      });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
    it(`flags within 1 s when sliding away from the bridge (key D, yaw 0.57, north bank), at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: -6.2, keys: new Set(['d']), yaw: 0.57 });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(true);
    });
    it(`flags within 1 s when sliding away from the bridge (joystick (1, 0.5)), at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: 6.2, joystick: { x: 1, y: 0.5 } });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(true);
    });
    it(`flags within 1 s when sliding away from the bridge (joystick (1, 1)), at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: 6.2, joystick: { x: 1, y: 1 } });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(true);
    });
    it(`flags within 1 s when sliding away from the bridge (key S, yaw 0.57), at dt ${dt}`, () => {
      // At the default camera yaw, S pushes (0.54, 0.84): toward the river and
      // away from the bridge, so the hint must come at once, not at the corner.
      const s = state({ x: 3.5, z: 6.2, keys: new Set(['s']), yaw: 0.57 });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(true);
    });
    it(`does not flag when sliding toward the bridge (key D, yaw 0.57), at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: 6.2, keys: new Set(['d']), yaw: 0.57 });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
  }
  it('does not flag for a walk along the bank even at the map corner (key S, 10 s)', () => {
    const s = state({ x: 3.5, z: 6.2, keys: new Set(['s']) });
    for (let t = 0; t < 10; t += 1 / 60) stepPlayer(s, 1 / 60);
    expect(s.riverStuck).toBe(false);
  });
});

describe('tap-to-move detour around VLM', () => {
  // VLM stands between the village and the west bridge mouth; a reroute from
  // anywhere near him must still reach the far bank, not give up at his feet.
  const vlm = { x: -3, z: 1.5, radius: 0.85 };
  const tap = new Vector3(20, 0, 6);
  for (const dt of [1 / 60, 1 / 20]) {
    it(`reaches the far bank from all 72 points around VLM at dt ${dt}`, () => {
      const failed: string[] = [];
      for (const radius of [1.4, 1.8, 2.4]) {
        for (let deg = 0; deg < 360; deg += 15) {
          const a = (deg * Math.PI) / 180;
          const s = state({
            x: vlm.x + radius * Math.cos(a),
            z: vlm.z + radius * Math.sin(a),
            obstacles: [vlm],
          });
          rerouteTo(s, tap);
          const left = walkTo(s, tap, dt);
          if (left >= 0.3) {
            failed.push(
              `r=${radius} ${deg}° left ${left.toFixed(2)} at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
            );
          }
        }
      }
      expect(failed).toEqual([]);
    });
    it(`reaches the far bank from every grid point west of VLM at dt ${dt}`, () => {
      const failed: string[] = [];
      for (let x = -12; x <= -5; x += 1) {
        for (let z = -2; z <= 8; z += 1) {
          const s = state({ x, z, obstacles: [vlm] });
          rerouteTo(s, tap);
          const left = walkTo(s, tap, dt);
          if (left >= 0.3) {
            failed.push(
              `(${x}, ${z}) left ${left.toFixed(2)} at (${s.player.position.x.toFixed(2)}, ${s.player.position.z.toFixed(2)})`,
            );
          }
        }
      }
      expect(failed).toEqual([]);
    });
  }
});

describe('riverStuck across frame rates', () => {
  // Same push, same verdict at 120/60/20 Hz: the measure is progress as a
  // fraction of the attempted step, never progress per frame.
  const pushes = [
    { name: 'key D, yaw +0.10', over: { keys: new Set(['d']), yaw: 0.1 } },
    { name: 'key D, yaw -0.10', over: { keys: new Set(['d']), yaw: -0.1 } },
    { name: 'joystick (1, 0.15)', over: { joystick: { x: 1, y: 0.15 } } },
    { name: 'joystick (1, -0.15)', over: { joystick: { x: 1, y: -0.15 } } },
    { name: 'joystick (1, 0.3)', over: { joystick: { x: 1, y: 0.3 } } },
    { name: 'joystick (1, -0.3)', over: { joystick: { x: 1, y: -0.3 } } },
  ] as const;
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it.each(pushes.map((p) => [p.name, p.over] as const))(
      `flags riverStuck within 1 s at dt ${dt}: %s`,
      (_name, over) => {
        const s = state({ x: 3.5, z: 6.2, ...over });
        for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
        expect(s.riverStuck).toBe(true);
      },
    );
  }
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    it(`does not flag riverStuck for a push away from the river at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: 6.2, keys: new Set(['a']) });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
    it(`does not flag riverStuck for a walk along the bank at dt ${dt}`, () => {
      const s = state({ x: 3.5, z: 6.2, keys: new Set(['s']) });
      for (let t = 0; t < 1; t += dt) stepPlayer(s, dt);
      expect(s.riverStuck).toBe(false);
    });
  }
});
