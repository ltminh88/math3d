// Binds the last-area rules (last-area-restore.ts) to the game: the active profile, the
// bridge quest, the world's player model and the device store.
import { activeProfile } from './active-learner';
import { gameState, getWorld } from './game-state';
import { createLastAreaStore } from './last-area';
import { createLastAreaRestore } from './last-area-restore';

const store = createLastAreaStore();
const restore = createLastAreaRestore({
  profileId: () => activeProfile()?.id,
  crossedBridge: () => gameState.progress.questComplete,
  worldActive: () => getWorld().active,
  place(x, z) {
    const world = getWorld();
    world.clearInput();
    world.player.position.set(x, 0, z);
    world.snapCamera();
  },
  store,
});

// When the page hides, the next write may be minutes away: try once more to store the
// profiles a refused write left behind, while the page is still alive.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) store.flushUnsaved();
  });
}

/** Call when the adventure starts, before the area badge is refreshed. True when the child
 *  opens in a remembered area instead of the village. */
export const placePlayerAtLastArea = (): boolean => restore.placeOnStart();

/** Remembers the area the playing child just entered. */
export const rememberCurrentArea = (areaId: string): void => restore.remember(areaId);

/** Call when a reset has put the player back at the village start. */
export const forgetLastArea = (): void => restore.forgetOnReset();

/** Call when the store refused that reset. */
export const lastAreaResetDidNotLand = (): void => restore.resetDidNotLand();
