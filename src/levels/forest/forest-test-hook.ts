// Test builds only (`vite build --mode test`): `window.__forest` lets e2e specs find the fruit, the
// friends and the baskets on the screen, to see that no card covers them and to tap them.
import { type Camera, Vector3 } from 'three';
import type { ForestTableView } from './forest-table-view';
import type { SharingState } from './sharing-model';

export interface ForestTestHook {
  /** Client (CSS px) point of `pile`, `fruit:i` or `group:i` (a friend's fruit, or a basket). */
  point(id: string): { x: number; y: number } | null;
}

declare global {
  interface Window {
    __forest?: ForestTestHook;
  }
}

export function installForestTestHook(
  table: ForestTableView,
  sharing: () => SharingState,
  camera: Camera,
  canvas: HTMLCanvasElement,
): () => void {
  window.__forest = {
    point(id) {
      const fruit = id.startsWith('fruit:') ? table.props.position(Number(id.slice(6))) : null;
      const spot = id.startsWith('fruit:') ? fruit : table.zoneCenter(id, sharing());
      if (!spot) return null;
      camera.updateMatrixWorld();
      const at = new Vector3(spot.x, fruit?.y ?? 0.1, spot.z).project(camera);
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + ((at.x + 1) / 2) * rect.width,
        y: rect.top + ((1 - at.y) / 2) * rect.height,
      };
    },
  };
  return () => {
    delete window.__forest;
  };
}
