// The `#interact` button and the E key act on the nearest interactable in reach (VLM, level
// gates, the shop stall, and the "Qua cầu" bridge crossing). For VLM the button keeps its
// recovered markup byte for byte; other targets show their own label.
import { isLevelRunning } from '../levels/shared/level-gates';
import { BRIDGE_MOUTH_EAST, BRIDGE_MOUTH_WEST } from '../world/bridge-waypoints';
import { CROSS_BRIDGE_RADIUS } from '../world/cross-bridge-walk';
import type { Interactable } from '../world/world-interactables';
import type { WorldPublicApi } from '../world/world-public-api';
import { shouldShowCrossBridge } from './cross-bridge-button';
import { crossBridgeLabel } from './cross-bridge-strings';
import { gameState, getWorld } from './game-state';
import { talkToGuide } from './guide-dialog';
import { byId, icon } from './icons';
import { isCoarsePointer } from './pointer-kind';

/** VLM's reach: the recovered `nearMilo()` distance (strictly closer than 3.1). */
export const GUIDE_REACH = 3.1;

let guideHtml: string | undefined;
let shown = '';
let hidden: boolean | undefined;

/** Registers VLM as the interactable that wins near ties (call once the world exists). */
export function registerGuideInteractable(): void {
  const world = getWorld();
  world.registerInteractable({
    id: 'vlm',
    position: { x: world.milo.position.x, z: world.milo.position.z },
    radius: GUIDE_REACH,
    priority: 0,
    label: () => 'VLM',
    onInteract: talkToGuide,
  });
}

/**
 * The "Qua cầu" target for the #interact button, when it should show: the
 * bridge is finished, the player stands near one of the two bridge mouths,
 * the world is playing normally, no other invitation is showing, and the
 * screen is touch. Returns undefined otherwise (including on desktop, where
 * the button never offers the crossing).
 */
export function crossBridgeTarget(
  world: WorldPublicApi,
  other: Interactable | undefined,
): Interactable | undefined {
  const show = shouldShowCrossBridge({
    playerX: world.player.position.x,
    playerZ: world.player.position.z,
    bridgeCount: gameState.progress.bridge,
    hasOtherInvitation: other !== undefined,
    paused: world.paused,
    dialogOpen: gameState.dialogKind !== '',
    inLevel: isLevelRunning(),
    isTouch: isCoarsePointer(),
  });
  if (!show) return undefined;
  const { x, z } = world.player.position;
  const west = Math.hypot(x - BRIDGE_MOUTH_WEST, z);
  const east = Math.hypot(x - BRIDGE_MOUTH_EAST, z);
  const mouthX = west <= east ? BRIDGE_MOUTH_WEST : BRIDGE_MOUTH_EAST;
  return {
    id: 'cross-bridge',
    position: { x: mouthX, z: 0 },
    radius: CROSS_BRIDGE_RADIUS,
    label: () => crossBridgeLabel(),
    onInteract: () => world.crossBridge(),
  };
}

/** Shows/hides the interact button for `target` (DOM touched only when it changes). */
export function renderInteractButton(target: Interactable | undefined, paused: boolean): void {
  const button = byId('interact');
  const hide = !target || paused;
  if (hide !== hidden) {
    hidden = hide;
    button.hidden = hide;
  }
  if (!target) return;
  // Captured after the shell was translated, so the VLM prompt stays in the current language.
  guideHtml ??= button.innerHTML;
  const key = target.id === 'vlm' ? 'vlm' : `${target.id}|${target.label()}`;
  if (key === shown) return;
  shown = key;
  if (target.id === 'vlm') {
    button.innerHTML = guideHtml;
    return;
  }
  button.innerHTML = `<kbd>E</kbd> <span></span> ${icon('arrow')}`;
  (button.querySelector('span') as HTMLElement).textContent = target.label();
}

/**
 * E key / interact button: use the nearest interactable (or the bridge
 * crossing when it shows), else nudge the player toward VLM.
 */
export function interactWithNearest(): void {
  const world = getWorld();
  if (!world.active || world.paused) return;
  const other = world.nearestInteractable();
  const target = other ?? crossBridgeTarget(world, other);
  if (target) target.onInteract();
  else talkToGuide();
}
