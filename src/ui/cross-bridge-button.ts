// The "Qua cầu" button: while the player stands on the west bank and the bridge
// is finished, one tap walks across the bridge to the east bank — the reliable
// way over on a phone, where a ground tap is squeezed between the panels.
import { BRIDGE_SEGMENTS, RIVER } from '../config/world-constants';
import type { WorldPublicApi } from '../world/world-public-api';
import { gameState } from './game-state';
import { byId } from './icons';

/** West-bank edge: the same 0.3 the bridge routing and the collision test use. */
const WEST_BANK_EDGE = RIVER.riverMin - 0.3;

/** True while the button can do anything: west bank, finished bridge. */
export function shouldShowCrossBridge(playerX: number, bridgeCount: number): boolean {
  return playerX <= WEST_BANK_EDGE && bridgeCount === BRIDGE_SEGMENTS;
}

let wired = false;

/** Shows/hides the button for the world's current state (DOM touched only on change). */
export function renderCrossBridgeButton(world: WorldPublicApi): void {
  const button = byId('cross-bridge');
  if (!wired) {
    wired = true;
    button.onclick = () => {
      if (!world.active || world.paused) return;
      world.crossBridge();
    };
  }
  const show =
    world.active &&
    !world.paused &&
    shouldShowCrossBridge(world.player.position.x, gameState.progress.bridge);
  button.hidden = !show;
}
