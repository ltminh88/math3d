// Rebuilds the player model when the avatar changes, in place: the old model meshes
// leave the group (their geometries disposed; the shared material cache stays) while
// worn cosmetics stay attached at the same anchors. A no-op when already that avatar.
import type { Group, Mesh } from 'three';
import type { Avatar } from '../save/save-types';
import { buildGirlModel } from './characters-girl-model';
import { buildPlayerModel, type PlayerModelParts } from './characters-milo-avatar';
import type { WorldBuildContext } from './world-build-context';

export type { PlayerModelParts };

export function swapPlayerModel(
  ctx: WorldBuildContext,
  player: Group,
  parts: PlayerModelParts,
  avatar: Avatar,
): PlayerModelParts {
  const wanted = avatar === 'girl' ? 'girl' : 'boy';
  if (parts.avatar === wanted) return parts;
  for (const child of [...player.children]) {
    if (child.userData.cosmeticSlot) continue;
    child.removeFromParent();
    child.traverse((node) => {
      if ((node as Mesh).isMesh) (node as Mesh).geometry.dispose();
    });
  }
  return wanted === 'girl' ? buildGirlModel(ctx, player) : buildPlayerModel(ctx, player);
}
