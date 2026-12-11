// The girl model: same height and anchors as the boy, with long back hair, side
// locks, a flared dress, a narrower torso, bigger eyes and blush. Same-colour
// parts share one merged mesh, so the extra detail costs no extra draw calls.
import { BoxGeometry, type BufferGeometry, CylinderGeometry, type Group, type Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  type BodyPrimitive,
  type CharacterAnchors,
  HAIR,
  type PlayerModelParts,
  SKIN,
} from './characters-milo-avatar';
import type { WorldBuildContext } from './world-build-context';
import { addBox, addMesh, addSphere } from './world-primitives';

const GIRL_SHIRT = 0x9774b8;
const BLUSH = 0xf18e81;

/** The same three anchor points as the boy model, so shop items hang identically. */
export const GIRL_ANCHORS: CharacterAnchors = {
  head: [0, 2.1, 0],
  neck: [0, 1.32, 0],
  back: [0, 1.1, -0.64],
};

/**
 * Body volumes of the girl model, mirroring buildGirlModel below (torso, dress
 * cone, head, hair, back hair, locks, backpack, arms, legs). The shop visibility
 * test reads these; update both together.
 */
export const GIRL_BODY: readonly BodyPrimitive[] = [
  { kind: 'box', center: [0, 0.93, 0], size: [0.64, 0.8, 0.44] },
  { kind: 'cone', center: [0, 0], baseY: 0.15, topY: 0.9, bottomR: 0.55, topR: 0.36 },
  { kind: 'sphere', center: [0, 1.67, 0], r: 0.45 },
  { kind: 'sphere', center: [0, 1.93, -0.035], r: 0.43, yScale: 0.65 },
  { kind: 'box', center: [0, 1.46, -0.4], size: [0.56, 0.88, 0.16] },
  { kind: 'box', center: [-0.47, 1.55, 0.15], size: [0.12, 0.4, 0.12] },
  { kind: 'box', center: [0.47, 1.55, 0.15], size: [0.12, 0.4, 0.12] },
  { kind: 'box', center: [0, 1, -0.36], size: [0.52, 0.65, 0.3] },
  { kind: 'box', center: [-0.46, 0.94, 0], size: [0.2, 0.65, 0.23] },
  { kind: 'box', center: [0.46, 0.94, 0], size: [0.2, 0.65, 0.23] },
  { kind: 'box', center: [-0.16, 0.22, 0], size: [0.23, 0.4, 0.26] },
  { kind: 'box', center: [0.16, 0.22, 0], size: [0.23, 0.4, 0.26] },
];

const at = (geometry: BufferGeometry, x: number, y: number, z: number): BufferGeometry =>
  geometry.translate(x, y, z);

/** One mesh from several same-colour parts (the part geometries are spent by the merge). */
const mergedMesh = (
  ctx: WorldBuildContext,
  parent: Group,
  parts: BufferGeometry[],
  color: number,
): Mesh => {
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  if (!merged) throw new Error('girl model parts did not merge');
  return addMesh(ctx, parent, merged, color, 0, 0, 0);
};

/** Builds the girl model into `player`; the dress hangs from the torso, not the legs. */
export function buildGirlModel(ctx: WorldBuildContext, player: Group): PlayerModelParts {
  const shirt = mergedMesh(
    ctx,
    player,
    [
      at(new BoxGeometry(0.64, 0.8, 0.44), 0, 0.93, 0),
      at(new CylinderGeometry(0.36, 0.55, 0.75, 8), 0, 0.525, 0),
    ],
    GIRL_SHIRT,
  );
  addSphere(ctx, player, 0, 1.67, 0, 0.45, SKIN);
  const hair = addSphere(ctx, player, 0, 1.93, -0.035, 0.43, HAIR);
  hair.scale.y = 0.65;
  const ponytail = mergedMesh(
    ctx,
    player,
    [
      at(new BoxGeometry(0.56, 0.88, 0.16), 0, 1.46, -0.4),
      at(new BoxGeometry(0.12, 0.4, 0.12), -0.47, 1.55, 0.15),
      at(new BoxGeometry(0.12, 0.4, 0.12), 0.47, 1.55, 0.15),
    ],
    HAIR,
  );
  for (const side of [-0.16, 0.16]) {
    addSphere(ctx, player, side, 1.72, 0.394, 0.055, 0x273c35);
  }
  mergedMesh(
    ctx,
    player,
    [
      at(new BoxGeometry(0.09, 0.06, 0.02), -0.28, 1.62, 0.36),
      at(new BoxGeometry(0.09, 0.06, 0.02), 0.28, 1.62, 0.36),
    ],
    BLUSH,
  );
  const legs: Mesh[] = [];
  for (const side of [-0.16, 0.16]) {
    const leg = addBox(ctx, player, side, 0.22, 0, 0.23, 0.4, 0.26, 0x425f70);
    addBox(ctx, leg, 0, -0.14, 0.08, 0.27, 0.14, 0.38, 0xfaf2d6);
    legs.push(leg);
  }
  addBox(ctx, player, -0.46, 0.94, 0, 0.2, 0.65, 0.23, SKIN);
  addBox(ctx, player, 0.46, 0.94, 0, 0.2, 0.65, 0.23, SKIN);
  addBox(ctx, player, 0, 1, -0.36, 0.52, 0.65, 0.3, 0x599989);
  addBox(ctx, player, 0, 1, -0.54, 0.32, 0.25, 0.1, 0xf0cd76);
  return { shirt, hair, ponytail, legs, avatar: 'girl' };
}
