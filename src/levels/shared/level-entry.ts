// Entering a level, whichever way a child comes: through its gate, from the big map or from their
// own page. It asks who may play it and whether the stage is open, starts the run through the level
// host, and says so when nothing starts.
import { reloadForNewBuild } from '../../core/stale-build-reload';
import { activeLearner } from '../../ui/active-learner';
import { th } from '../../ui/english/english-home-strings';
import { gameState } from '../../ui/game-state';
import { connectedStore } from '../../ui/progress-sync';
import { showToast } from '../../ui/toast-and-persist';
import type { WorldPublicApi } from '../../world/world-public-api';
import { homeLevel } from './home-levels';
import { type EnterOutcome, LevelHost } from './level-host';
import { createLevelHostPorts } from './level-host-ports';
import { tl } from './level-host-strings';
import { clearRequestedStage, requestStage } from './level-stage-override';
import type { PlayableLevel } from './level-types';
import { blockedEntryHint } from './stage-entry-block';

let host: LevelHost | undefined;

/** Once, after the world is built: the host runs every level on the world's renderer. */
export function setUpLevelHost(world: WorldPublicApi): void {
  host = new LevelHost(createLevelHostPorts(world));
}

/** A level is loading or running: world keys, map and settings stay out of its way. */
export const isLevelRunning = (): boolean => host?.running ?? false;

/** Starts a run. No `definition`: the level is not shipped yet. */
export async function enterLevel(
  definition: PlayableLevel | undefined,
  allowed: boolean,
  stage?: number,
): Promise<EnterOutcome> {
  if (!allowed) {
    showToast(th('notOpenYet'));
    return 'failed';
  }
  const store = connectedStore();
  if (!definition || !host || !store) {
    showToast(tl('loadFailed'));
    return 'failed';
  }
  const blocked = blockedEntryHint(definition, store.getSnapshot().levelProgress, stage);
  if (blocked) {
    showToast(blocked);
    return 'failed';
  }
  gameState.audio.unlock();
  const outcome = await host.enter(definition);
  // A tab older than the last deploy: reload onto the new build (progress is already saved).
  if (outcome === 'stale' && reloadForNewBuild()) showToast(tl('reloadingNewBuild'));
  else if (outcome === 'stale' || outcome === 'failed') showToast(tl('loadFailed'));
  return outcome;
}

/** Starts a run of one stage asked for; absent = the next stage, as at the gate. */
export async function enterRequestedStage(
  definition: PlayableLevel | undefined,
  allowed: boolean,
  stage?: number,
): Promise<EnterOutcome> {
  if (!definition || !host || !connectedStore()) {
    showToast(tl('loadFailed'));
    return 'failed';
  }
  if (stage !== undefined) requestStage(definition.id, stage);
  const outcome = await enterLevel(definition, allowed, stage);
  // A run that never started must not leave a stale stage armed for a later entry.
  if (outcome !== 'entered') clearRequestedStage();
  return outcome;
}

/** Starts a stage of a level that has no gate, from the page of the child it is for. */
export async function enterHomeLevel(levelId: string, stage: number): Promise<EnterOutcome> {
  const level = homeLevel(levelId);
  return enterRequestedStage(level?.definition, level?.allowed(activeLearner()) ?? false, stage);
}
