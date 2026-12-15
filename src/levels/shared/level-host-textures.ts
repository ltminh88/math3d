import type { Scene, Texture } from 'three';
import { isShared } from '../../core/shared-asset-cache';

/** Background/environment textures are not reached by the disposer's mesh traversal. */
export function disposeSceneTextures(scene: Scene): void {
  for (const value of [scene.background, scene.environment]) {
    const texture = value as Texture | null;
    if (texture?.isTexture && !isShared(texture)) texture.dispose();
  }
}
