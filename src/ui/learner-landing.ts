// Where each child lands. A child without math (content-access.ts) skips the welcome menu
// and opens straight on the English home; every way back to the menu or into the world
// brings that child to the English home instead.
import { contentAccessFor } from '../learning/content-access';
import type { LearnerKind } from '../store/save-schema';
import { viet3Allowed } from '../viet3/viet3-access';
import { activeLearner } from './active-learner';
import { whenStoreReady } from './boot-window-action-gate';
import { th } from './english/english-home-strings';
import { gameState } from './game-state';
import { closeMap } from './map-overlay';
import { showToast } from './toast-and-persist';
import { syncViet3Door } from './viet3-door';

export const mathAllowed = (): boolean => contentAccessFor(activeLearner()).math;

export const englishHomeOpen = (): boolean =>
  document.getElementById('english-home')?.hidden === false;

/** English home is its own lazy chunk; a failed chunk shows one short line and can be retried. */
export function openEnglishHome(): void {
  void import('./english/english-home')
    .then((m) => m.startEnglishHome())
    .catch(() => showToast(th('homeLoadFailed')));
}

/** The same page, opened at grade-3 Vietnamese. */
export function openViet3Home(): void {
  void import('./english/english-home')
    .then((m) => m.startEnglishHome('viet3'))
    .catch(() => showToast(th('viet3LoadFailed')));
}

/** Takes the open English home away; the welcome menu comes in its place. */
export async function leaveEnglishHome(): Promise<void> {
  const home = await import('./english/english-home');
  home.leaveEnglishMode();
}

/** Leaves the 3D world (if it is active) for the English home. */
export function landOnEnglishHome(): void {
  closeMap();
  const world = gameState.world;
  if (world) {
    world.active = false;
    world.clearInput();
  }
  gameState.audio.music(false);
  document.body.classList.remove('playing');
  openEnglishHome();
}

/**
 * After the tab's child changed — picked in "Ai đang chơi?" or followed after another tab
 * replaced it. `before` is the child the tab held until then.
 */
export async function landAfterPick(before: LearnerKind): Promise<void> {
  syncViet3Door(() => whenStoreReady('play-viet3', openViet3Home), viet3Allowed(activeLearner()));
  if (!mathAllowed()) {
    landOnEnglishHome();
    return;
  }
  if (englishHomeOpen() && !contentAccessFor(before).math) await leaveEnglishHome();
}
