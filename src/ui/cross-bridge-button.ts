// The "Qua cầu" target on the #interact button: when it shows, and only then.
// The button itself is the shared interact button (src/ui/interact-target.ts);
// this file is the pure show/hide decision, so every input is testable.
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { BRIDGE_MOUTH_EAST, BRIDGE_MOUTH_WEST } from '../world/bridge-waypoints';
import { CROSS_BRIDGE_RADIUS, onRiverBank } from '../world/cross-bridge-walk';

/** Every fact the show/hide decision needs. */
export interface CrossBridgeVisibility {
  /** Player ground position. */
  playerX: number;
  playerZ: number;
  /** Built bridge segments (6 = finished). */
  bridgeCount: number;
  /** Another interactable is in reach and takes priority (VLM, gate, shop). */
  hasOtherInvitation: boolean;
  /** World paused (dialog, map, or explicit pause). */
  paused: boolean;
  /** The shared <dialog> is open. */
  dialogOpen: boolean;
  /** A level owns the renderer. */
  inLevel: boolean;
  /** Touch screen (where #touch-controls shows); desktop never shows it. */
  isTouch: boolean;
}

/**
 * True while the "Qua cầu" target shows on the #interact button: the bridge
 * is finished, the player stands on a bank near one of the two bridge mouths
 * (on the bridge itself the crossing is already under way), the world is
 * playing normally, no other invitation is showing, and the screen is touch. The spawn (-6, 6) is 10.8 from the west mouth, outside the
 * radius 8, so the button never shows there.
 */
export function shouldShowCrossBridge(input: CrossBridgeVisibility): boolean {
  if (input.bridgeCount !== BRIDGE_SEGMENTS) return false;
  if (input.hasOtherInvitation) return false;
  if (input.paused || input.dialogOpen || input.inLevel) return false;
  if (!input.isTouch) return false;
  if (!onRiverBank(input.playerX)) return false;
  const nearWest =
    Math.hypot(input.playerX - BRIDGE_MOUTH_WEST, input.playerZ) < CROSS_BRIDGE_RADIUS;
  const nearEast =
    Math.hypot(input.playerX - BRIDGE_MOUTH_EAST, input.playerZ) < CROSS_BRIDGE_RADIUS;
  return nearWest || nearEast;
}
