// Opens the game where the child last stood. Each child's area is remembered as they walk
// and, the first time that child starts playing on this page (a reload, a language change,
// or another child taking over), the player is put at the front of that area's gate. The
// same child coming back from the menu keeps their exact spot.
import { activeProfile } from './active-learner';
import { gameState, getWorld } from './game-state';
import { areaSpawnPoint, createLastAreaStore } from './last-area';

/** Where the built world puts the player (world-build-pipeline.ts). */
const VILLAGE_START = { x: -6, z: 6 };

const store = createLastAreaStore();
/** The child the player model was last placed for on this page. */
let placedFor: string | undefined;

/** Call when the adventure starts, before the area badge is refreshed. */
export function placePlayerAtLastArea(): void {
  const profileId = activeProfile()?.id;
  if (!profileId || placedFor === profileId) return;
  const freshPage = placedFor === undefined;
  placedFor = profileId;
  const remembered = areaSpawnPoint(store.read(profileId), gameState.progress.questComplete);
  // A fresh page already has the player at the village start: leave it untouched.
  if (!remembered && freshPage) return;
  const { x, z } = remembered ?? VILLAGE_START;
  const world = getWorld();
  world.clearInput();
  world.player.position.set(x, 0, z);
  world.snapCamera();
}

/** Remembers the area the playing child just entered. */
export function rememberCurrentArea(areaId: string): void {
  const profileId = activeProfile()?.id;
  // Until this child has been placed, the player model still stands where the last one left it.
  if (!profileId || placedFor !== profileId || !getWorld().active) return;
  store.write(profileId, areaId);
}

/** A journey started over opens at the village again. */
export function forgetLastArea(): void {
  const profileId = activeProfile()?.id;
  if (profileId) store.clear(profileId);
}
