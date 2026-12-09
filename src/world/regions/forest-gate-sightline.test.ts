import { Group, type Mesh, Raycaster, Scene, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVEL_GATES } from '../../config/level-gate-config';
import { gateFrontPoint } from '../../levels/shared/level-gate-builder';
import { DEFAULT_DISTANCE, DEFAULT_PITCH, DEFAULT_YAW } from '../camera-rig';
import type { WorldBuildContext } from '../world-build-context';
import { buildForestTrees } from './meadow-forest-builder';

// From the default camera, a child standing at the forest gate (where "Vào cổng" shows) and the
// front of the gate itself are in plain sight: no tree of the forest ring stands in between.

const gate = LEVEL_GATES.find((g) => g.levelId === 'forest');
if (!gate) throw new Error('forest gate missing');

function forestTrees(): Mesh[] {
  const ctx: WorldBuildContext = {
    scene: new Scene(),
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
  };
  buildForestTrees(ctx);
  ctx.scene.updateMatrixWorld(true);
  const meshes: Mesh[] = [];
  ctx.scene.traverse((o) => {
    if ((o as Mesh).isMesh) meshes.push(o as Mesh);
  });
  return meshes;
}

/** The camera while the player stands at `focus` (the rig aims at the ground under the player). */
function cameraFor(focus: { x: number; z: number }): Vector3 {
  const flat = Math.cos(DEFAULT_PITCH) * DEFAULT_DISTANCE;
  return new Vector3(
    focus.x + Math.sin(DEFAULT_YAW) * flat,
    Math.sin(DEFAULT_PITCH) * DEFAULT_DISTANCE,
    focus.z + Math.cos(DEFAULT_YAW) * flat,
  );
}

function blockers(trees: Mesh[], camera: Vector3, target: Vector3): number {
  const toTarget = target.clone().sub(camera);
  const ray = new Raycaster(camera, toTarget.clone().normalize(), 0, toTarget.length());
  return ray.intersectObjects(trees, false).length;
}

describe('forest gate sight line', () => {
  const trees = forestTrees();
  const front = gateFrontPoint(gate);
  const camera = cameraFor(front);

  it('the player at the gate is not hidden behind a tree', () => {
    for (const y of [0.3, 0.9, 1.5]) {
      const at = new Vector3(front.x, y, front.z);
      expect(blockers(trees, camera, at), `player at height ${y}`).toBe(0);
    }
  });

  it('the front of the gate (portal and sign) is not covered by a crown', () => {
    const [gx, gz] = gate.position;
    for (const [dx, y] of [
      [-1, 1.4],
      [0, 1.4],
      [1, 1.4],
      [0, 2.6],
      [0, 3.75],
    ] as const) {
      const at = new Vector3(gx + dx, y, gz + 0.1);
      expect(blockers(trees, camera, at), `gate point ${dx},${y}`).toBe(0);
    }
  });
});
