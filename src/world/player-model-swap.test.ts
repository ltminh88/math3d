// The avatar swap: rebuilds the player model in place, keeps worn cosmetics attached,
// disposes the old geometries, and never touches the host state.

import {
  BoxGeometry,
  type BufferGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Scene,
} from 'three';
import { describe, expect, it } from 'vitest';
import { buildPlayerModel, type PlayerModelParts } from './characters-milo-avatar';
import { swapPlayerModel } from './player-model-swap';
import type { WorldBuildContext } from './world-build-context';

const fakeCtx = (): WorldBuildContext => ({
  scene: new Scene(),
  materials: new Map(),
  obstacles: [],
  floaters: [],
  ripples: [],
  windmill: new Group(),
});

/** Top-level model meshes of the player group (shoes hang under the legs; cosmetics excluded). */
const modelMeshes = (player: Group): Mesh[] =>
  player.children.filter((c) => (c as Mesh).isMesh && !c.userData.cosmeticSlot) as Mesh[];

/** Every geometry of the model subtree (shoes included, cosmetics excluded). */
const geometriesOf = (player: Group): BufferGeometry[] => {
  const out: BufferGeometry[] = [];
  player.traverse((node: Object3D) => {
    const mesh = node as Mesh;
    if (mesh.isMesh && !mesh.userData.cosmeticSlot) out.push(mesh.geometry);
  });
  return out;
};

/** A worn cosmetic mesh, as the shop applier attaches it (tagged slot, kept on swap). */
const wornCosmetic = (): Mesh => {
  const mesh = new Mesh(
    new BoxGeometry(0.5, 0.6, 0.18),
    new MeshStandardMaterial({ color: 0x3b7f8c }),
  );
  mesh.name = 'cosmetic:avatar-backpack';
  mesh.userData.cosmeticSlot = 'avatar-outfit';
  mesh.position.set(0, 1.1, -0.64);
  return mesh;
};

const buildBoy = (ctx: WorldBuildContext, player: Group): PlayerModelParts =>
  buildPlayerModel(ctx, player);

describe('avatar swap', () => {
  it('swap to the same avatar changes nothing', () => {
    const ctx = fakeCtx();
    const player = new Group();
    const parts = buildBoy(ctx, player);
    const before = [...player.children];
    expect(swapPlayerModel(ctx, player, parts, 'boy')).toBe(parts);
    expect(player.children).toEqual(before);
  });

  it('swap boy to girl rebuilds the model and keeps the worn cosmetic attached', () => {
    const ctx = fakeCtx();
    const player = new Group();
    const cosmetic = wornCosmetic();
    player.add(cosmetic);
    const parts = buildBoy(ctx, player);
    const oldGeometries = geometriesOf(player);
    let disposedFired = 0;
    for (const g of oldGeometries) g.addEventListener('dispose', () => disposedFired++);
    const girlParts = swapPlayerModel(ctx, player, parts, 'girl');
    expect(girlParts.avatar).toBe('girl');
    expect(girlParts).not.toBe(parts);
    expect(girlParts.legs).toHaveLength(2);
    expect(disposedFired).toBe(oldGeometries.length);
    expect(player.children).toContain(cosmetic);
    expect(cosmetic.position.toArray()).toEqual([0, 1.1, -0.64]);
    expect(modelMeshes(player)).toHaveLength(13);
  });

  it('swap girl back to boy restores the boy mesh count', () => {
    const ctx = fakeCtx();
    const player = new Group();
    const boyParts = buildBoy(ctx, player);
    const girlParts = swapPlayerModel(ctx, player, boyParts, 'girl');
    const backParts = swapPlayerModel(ctx, player, girlParts, 'boy');
    expect(backParts.avatar).toBe('boy');
    expect(modelMeshes(player)).toHaveLength(12);
    expect(geometriesOf(player)).toHaveLength(14);
  });

  it('twenty swaps in a row leak no meshes or geometries', () => {
    const ctx = fakeCtx();
    const player = new Group();
    player.add(wornCosmetic());
    let parts = buildBoy(ctx, player);
    const seenGeometries = new Set<BufferGeometry>();
    let disposedGeometries = 0;
    for (let i = 0; i < 20; i++) {
      const next = i % 2 === 0 ? 'girl' : 'boy';
      for (const g of geometriesOf(player)) {
        if (!seenGeometries.has(g)) {
          seenGeometries.add(g);
          g.addEventListener('dispose', () => disposedGeometries++);
        }
      }
      parts = swapPlayerModel(ctx, player, parts, next);
      expect(modelMeshes(player)).toHaveLength(next === 'girl' ? 13 : 12);
      expect(player.children).toHaveLength((next === 'girl' ? 13 : 12) + 1);
    }
    expect(disposedGeometries).toBe(seenGeometries.size);
    expect(geometriesOf(player)).toHaveLength(14);
    for (const g of geometriesOf(player)) expect(seenGeometries.has(g)).toBe(false);
    expect(parts.avatar).toBe('boy');
  });

  it('an unknown avatar value counts as the boy and rebuilds nothing, twice over', () => {
    const ctx = fakeCtx();
    const player = new Group();
    const parts = buildBoy(ctx, player);
    const before = [...player.children];
    let disposed = 0;
    for (const g of geometriesOf(player)) g.addEventListener('dispose', () => disposed++);
    const stranger = 'stranger' as typeof parts.avatar;
    expect(swapPlayerModel(ctx, player, parts, stranger)).toBe(parts);
    expect(swapPlayerModel(ctx, player, parts, stranger)).toBe(parts);
    expect(player.children).toEqual(before);
    expect(disposed).toBe(0);
  });

  it('swap keeps the player group position and rotation untouched', () => {
    const ctx = fakeCtx();
    const player = new Group();
    player.position.set(-6, 0.36, 6);
    player.rotation.y = 1.2;
    const parts = buildBoy(ctx, player);
    swapPlayerModel(ctx, player, parts, 'girl');
    expect(player.position.toArray()).toEqual([-6, 0.36, 6]);
    expect(player.rotation.y).toBe(1.2);
  });
});
