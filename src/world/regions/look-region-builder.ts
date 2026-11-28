// Đảo Look (Phase 3, L2 site north-west): a sand islet in a pond ring, a striped
// lighthouse with a flag on top, two low bushes, and a plank bridge where the road
// enters from the south. Built into the expansion scratch group, then baked. Site probe
// (Phase 3): centre (-12,-32), 12x10 — L1 ([-12, 31]) failed because its road would run
// through the cottage at (-17, 6); this spot is clear of the village, the pond and the
// gazebo, and the tree at (-8, -17) stands 2.0 from the road centreline. Local coords
// are offsets from the centre; the gate stands at local (2,3), so the path from the
// bridge (local x=2, z 5.3..3.3) stays clear of every collision circle.
import type { Group, Object3D } from 'three';
import type { WorldBuildContext } from '../world-build-context';
import { addBox, addCylinder, addSphere, blockAt } from '../world-primitives';
import { expansionRegionGroup } from './expansion-region-group';

const WATER = 0x5cc6d6;
const SAND = 0xe8d29a;
const WOOD = 0xa47c52;
const WHITE = 0xfff6e0;
const RED = 0xd95f4b;
const DARK = 0x5a4632;
const LAMP = 0xffe9a8;
const FLAG = 0xe8b93b;
const BUSH = 0x4f9a62;

/** A striped lighthouse (three bands + gallery + lamp room + flag) at local (x, z). */
export function addLookLighthouse(
  ctx: WorldBuildContext,
  parent: Object3D,
  x: number,
  z: number,
): void {
  addCylinder(ctx, parent, x, 0.7, z, 1, 0.85, 1.4, WHITE, 12);
  addCylinder(ctx, parent, x, 2.1, z, 0.85, 0.7, 1.4, RED, 12);
  addCylinder(ctx, parent, x, 3.5, z, 0.7, 0.55, 1.4, WHITE, 12);
  addCylinder(ctx, parent, x, 4.25, z, 0.9, 0.9, 0.15, DARK, 12);
  addCylinder(ctx, parent, x, 4.7, z, 0.45, 0.45, 0.7, LAMP, 10);
  addCylinder(ctx, parent, x, 5.1, z, 0, 0.55, 0.5, RED, 10);
  addCylinder(ctx, parent, x, 5.6, z, 0.04, 0.04, 1, DARK, 6);
  addBox(ctx, parent, x + 0.37, 5.85, z, 0.7, 0.35, 0.04, FLAG);
}

/** A low round bush at local (x, z); no collision circle. */
export function addLookBush(ctx: WorldBuildContext, parent: Object3D, x: number, z: number): void {
  addSphere(ctx, parent, x, 0.4, z, 0.6, BUSH);
}

function lighthouse(ctx: WorldBuildContext, islet: Group, x: number, z: number): void {
  addLookLighthouse(ctx, islet, x, z);
  blockAt(ctx, islet, x, z, 0.9);
}

function bush(ctx: WorldBuildContext, islet: Group, x: number, z: number): void {
  addLookBush(ctx, islet, x, z);
  blockAt(ctx, islet, x, z, 0.5);
}

export function buildLook(ctx: WorldBuildContext, solid: Group): void {
  const islet = expansionRegionGroup(solid, 'look');
  // Pond ring around the sand: the water disc shows between the sand edge and the pad.
  addCylinder(ctx, islet, 0, 0.03, 0, 5.5, 5.5, 0.08, WATER, 28);
  addCylinder(ctx, islet, 0, 0.06, 0, 4, 4, 0.12, SAND, 28);
  // Plank bridge from the road end (south edge) over the water ring onto the sand.
  for (let i = 0; i < 5; i++) {
    addBox(ctx, islet, 2, 0.16, 5.3 - i * 0.5, 1.2, 0.08, 0.5, WOOD);
  }
  lighthouse(ctx, islet, -2.5, -2);
  bush(ctx, islet, -3.5, 2.5);
  bush(ctx, islet, 3.5, -2);
}
