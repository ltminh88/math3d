// The girl model: same height and anchors as the boy, its own hair, dress and face,
// and no more than 20% extra triangles, materials or draw calls.

import {
  Box3,
  type BoxGeometry,
  type BufferGeometry,
  type CylinderGeometry,
  Group,
  type IcosahedronGeometry,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
  Scene,
  Vector3,
} from 'three';
import { describe, expect, it } from 'vitest';
import { buildGirlModel, GIRL_ANCHORS, GIRL_BODY } from './characters-girl-model';
import { buildPlayerModel, PLAYER_ANCHORS, type PlayerModelParts } from './characters-milo-avatar';
import type { WorldBuildContext } from './world-build-context';

const fakeCtx = (): WorldBuildContext => ({
  scene: new Scene(),
  materials: new Map(),
  obstacles: [],
  floaters: [],
  ripples: [],
  windmill: new Group(),
});

const meshesOf = (root: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  root.traverse((node) => {
    if ((node as Mesh).isMesh) out.push(node as Mesh);
  });
  return out;
};

const trianglesOf = (g: BufferGeometry): number =>
  g.index ? g.index.count / 3 : g.getAttribute('position').count / 3;

const statsOf = (root: Object3D) => {
  const meshes = meshesOf(root);
  return {
    meshes: meshes.length,
    visible: meshes.filter((m) => m.visible).length,
    triangles: meshes.reduce((sum, m) => sum + trianglesOf(m.geometry), 0),
    materials: new Set(meshes.map((m) => (m.material as MeshStandardMaterial).color.getHex())).size,
  };
};

const shapeOf = (m: Mesh): string => {
  const g = m.geometry;
  if (g.type === 'BoxGeometry') {
    const p = (g as BoxGeometry).parameters;
    return `box ${p.width}x${p.height}x${p.depth}`;
  }
  if (g.type === 'IcosahedronGeometry') {
    const p = (g as IcosahedronGeometry).parameters;
    return `ico r${p.radius} d${p.detail}`;
  }
  if (g.type === 'CylinderGeometry') {
    const p = (g as CylinderGeometry).parameters;
    return `cyl ${p.radiusTop}/${p.radiusBottom} h${p.height} s${p.radialSegments}`;
  }
  return g.type;
};

const signatureOf = (root: Object3D): string[] =>
  meshesOf(root).map((m) => {
    const color = (m.material as MeshStandardMaterial).color.getHexString();
    return [
      shapeOf(m),
      `@${m.position.x},${m.position.y},${m.position.z}`,
      `s${m.scale.x},${m.scale.y},${m.scale.z}`,
      `#${color}`,
      m.visible ? 'show' : 'hide',
    ].join(' ');
  });

/** The boy model as built on main: mesh, position, colour and visibility, in build order. */
const BOY_SIGNATURE = [
  'box 0.7x0.8x0.47 @0,0.93,0 s1,1,1 #ebae42 show',
  'ico r0.45 d1 @0,1.67,0 s1,1,1 #ffd5ae show',
  'ico r0.43 d1 @0,1.93,-0.035 s1,0.65,1 #513c32 show',
  'ico r0.25 d1 @0,1.66,-0.39 s1,1,1 #513c32 hide',
  'ico r0.042 d1 @-0.16,1.72,0.394 s1,1,1 #273c35 show',
  'box 0.25x0.55x0.28 @-0.16,0.3,0 s1,1,1 #425f70 show',
  'box 0.29x0.16x0.4 @0,-0.19,0.08 s1,1,1 #faf2d6 show',
  'ico r0.042 d1 @0.16,1.72,0.394 s1,1,1 #273c35 show',
  'box 0.25x0.55x0.28 @0.16,0.3,0 s1,1,1 #425f70 show',
  'box 0.29x0.16x0.4 @0,-0.19,0.08 s1,1,1 #faf2d6 show',
  'box 0.2x0.65x0.23 @-0.48,0.94,0 s1,1,1 #ffd5ae show',
  'box 0.2x0.65x0.23 @0.48,0.94,0 s1,1,1 #ffd5ae show',
  'box 0.52x0.65x0.3 @0,1,-0.36 s1,1,1 #599989 show',
  'box 0.32x0.25x0.1 @0,1,-0.54 s1,1,1 #f0cd76 show',
];

const buildBoy = (): { player: Group; parts: PlayerModelParts } => {
  const player = new Group();
  return { player, parts: buildPlayerModel(fakeCtx(), player) };
};

const buildGirl = (): { player: Group; parts: PlayerModelParts } => {
  const player = new Group();
  return { player, parts: buildGirlModel(fakeCtx(), player) };
};

describe('girl model', () => {
  it('boy model keeps its measured shape (mesh, position, colour, visibility)', () => {
    const { player } = buildBoy();
    expect(signatureOf(player)).toEqual(BOY_SIGNATURE);
    expect(statsOf(player)).toEqual({ meshes: 14, visible: 13, triangles: 508, materials: 8 });
  });

  it('girl model has the same three anchors as the boy model', () => {
    expect(GIRL_ANCHORS).toEqual(PLAYER_ANCHORS);
    expect(GIRL_ANCHORS.head).toEqual([0, 2.1, 0]);
    expect(GIRL_ANCHORS.neck).toEqual([0, 1.32, 0]);
    expect(GIRL_ANCHORS.back).toEqual([0, 1.1, -0.64]);
  });

  it('girl model returns the shared parts shape, two legs, avatar girl', () => {
    const { parts } = buildGirl();
    expect(parts.avatar).toBe('girl');
    expect(parts.legs).toHaveLength(2);
    expect(parts.shirt.isMesh).toBe(true);
    expect(parts.hair.isMesh).toBe(true);
    expect(parts.ponytail.isMesh).toBe(true);
  });

  it('girl model stays within 20% of the boy on triangles, materials and draw calls', () => {
    const boy = statsOf(buildBoy().player);
    const girl = statsOf(buildGirl().player);
    expect(girl.triangles).toBeLessThanOrEqual(boy.triangles * 1.2);
    expect(girl.materials).toBeLessThanOrEqual(Math.ceil(boy.materials * 1.2));
    expect(girl.meshes).toBeLessThanOrEqual(Math.ceil(boy.meshes * 1.2));
    expect(girl.visible).toBeLessThanOrEqual(Math.ceil(boy.visible * 1.2));
    expect(girl).toEqual({ meshes: 15, visible: 15, triangles: 520, materials: 9 });
  });

  it('girl model reaches the same height as the boy', () => {
    const boyTop = new Box3().setFromObject(buildBoy().player).max.y;
    const girlTop = new Box3().setFromObject(buildGirl().player).max.y;
    expect(girlTop).toBeCloseTo(boyTop, 6);
    expect(girlTop).toBeCloseTo(2.21, 2);
  });

  it('girl legs stay inside the dress at the full walk swing, both directions', () => {
    const { player, parts } = buildGirl();
    const dressRadiusAt = (y: number): number => 0.36 + ((0.9 - y) / 0.75) * 0.19;
    for (const swing of [0.55, -0.55]) {
      for (const leg of parts.legs) leg.rotation.x = swing;
      player.updateMatrixWorld(true);
      for (const leg of parts.legs) {
        leg.traverse((node) => {
          const mesh = node as Mesh;
          if (!mesh.isMesh) return;
          const pos = mesh.geometry.getAttribute('position');
          const v = new Vector3();
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
            if (v.y < 0.15) continue; // below the hem: free to show
            expect(Math.hypot(v.x, v.z)).toBeLessThanOrEqual(dressRadiusAt(v.y) + 0.001);
          }
        });
      }
    }
  });

  it('every girl mesh casts and receives shadows', () => {
    for (const mesh of meshesOf(buildGirl().player)) {
      expect(mesh.castShadow).toBe(true);
      expect(mesh.receiveShadow).toBe(true);
    }
  });

  it('girl body volumes mirror the girl model (dress cone, back hair, torso)', () => {
    const cone = GIRL_BODY.find((p) => p.kind === 'cone');
    expect(cone).toEqual({
      kind: 'cone',
      center: [0, 0],
      baseY: 0.15,
      topY: 0.9,
      bottomR: 0.55,
      topR: 0.36,
    });
    // Long back hair: its back face (z -0.48) covers the back of the head
    // sphere (z -0.45) without poking through the backpack (back face -0.51).
    const hairBox = GIRL_BODY.find(
      (p) => p.kind === 'box' && p.center[1] === 1.46 && p.center[2] === -0.4,
    );
    expect(hairBox).toEqual({ kind: 'box', center: [0, 1.46, -0.4], size: [0.56, 0.88, 0.16] });
    const torso = GIRL_BODY.find(
      (p) => p.kind === 'box' && p.center[1] === 0.93 && p.size[0] === 0.64,
    );
    expect(torso).toBeDefined();
  });
});
