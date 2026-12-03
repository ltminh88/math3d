// Where each child lands. A child without math (content-access.ts) skips the welcome menu
// and opens straight on the English home; every way back to the menu or into the world
// brings that child to the English home instead.
import { contentAccessFor } from '../learning/content-access';
import type { LearnerKind } from '../store/save-schema';
import { activeLearner } from './active-learner';
import { th } from './english/english-home-strings';
import { showToast } from './toast-and-persist';

export const mathAllowed = (): boolean => contentAccessFor(activeLearner()).math;

export const englishHomeOpen = (): boolean =>
  document.getElementById('english-home')?.hidden === false;

/** English home is its own lazy chunk; a failed chunk shows one short line and can be retried. */
export function openEnglishHome(): void {
  void import('./english/english-home')
    .then((m) => m.startEnglishHome())
    .catch(() => showToast(th('homeLoadFailed')));
}

/** After "Ai đang chơi?" closes: `before` is the child the tab held when it opened. */
export function landAfterPick(before: LearnerKind): void {
  if (!mathAllowed()) {
    openEnglishHome();
    return;
  }
  if (englishHomeOpen() && !contentAccessFor(before).math) {
    void import('./english/english-home').then((m) => m.leaveEnglishMode());
  }
}
