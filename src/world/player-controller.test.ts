// Player movement: the river-bank cases — a keyboard push into the river flags
// riverStuck (the UI hints at the bridge), tap-to-move waypoints advance on
// arrival, a stuck reroute clears, and a stuck same-bank tap keeps trying.
import { Group, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { type PlayerControlState, stepPlayer } from './player-controller';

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
