// Whose spot the one player model stands on. Each child's area is remembered as they walk
// and, the first time that child starts playing on a page (a reload, a language change, or
// another child taking over), the model is put at the front of that area's gate. The same
// child coming back from the menu keeps their exact spot. Kept free of the world and the
// store so the rules can be tested on their own; last-area-game-hooks.ts binds it to them.
import { areaSpawnPoint, type LastAreaStore } from './last-area';

/** Where the built world puts the player (world-build-pipeline.ts). */
const VILLAGE_START = { x: -6, z: 6 };

export interface LastAreaRestoreDeps {
  /** The child playing now; undefined until the store is connected. */
  profileId(): string | undefined;
  crossedBridge(): boolean;
  worldActive(): boolean;
  /** Puts the player model on a ground point and settles the camera there. */
  place(x: number, z: number): void;
  store: LastAreaStore;
}

export interface LastAreaRestore {
  /** Call when the adventure starts. True when the child was put in a remembered area. */
  placeOnStart(): boolean;
  /** Remembers the area the playing child just entered. */
  remember(areaId: string): void;
  /** Call when a reset has put the model back at the village start. */
  forgetOnReset(): void;
  /** Call when the store refused that reset: the profile keeps its id. */
  resetDidNotLand(): void;
}

export function createLastAreaRestore(deps: LastAreaRestoreDeps): LastAreaRestore {
  /** The child the model's spot belongs to; undefined while it stands at the village start. */
  let placedFor: string | undefined;
  /** The id a reset was run under: the store hands that child a new id a moment later. */
  let resetFrom: string | undefined;

  /** After a reset the same child continues under a new id: the spot is still theirs. A
   *  profile with a remembered area is another child, not that fresh id. */
  const followsReset = (profileId: string): boolean => {
    if (resetFrom === undefined || placedFor !== resetFrom) return false;
    if (deps.store.read(profileId) !== undefined) return false;
    placedFor = profileId;
    resetFrom = undefined;
    return true;
  };

  return {
    placeOnStart() {
      const profileId = deps.profileId();
      if (!profileId || placedFor === profileId || followsReset(profileId)) return false;
      const atVillageStart = placedFor === undefined;
      placedFor = profileId;
      const remembered = areaSpawnPoint(deps.store.read(profileId), deps.crossedBridge());
      if (remembered) {
        deps.place(remembered.x, remembered.z);
        return true;
      }
      // Another child's spot is not this child's: back to the village start.
      if (!atVillageStart) deps.place(VILLAGE_START.x, VILLAGE_START.z);
      return false;
    },
    remember(areaId) {
      const profileId = deps.profileId();
      if (!profileId || !deps.worldActive()) return;
      // Until this child has been placed, the model still stands where another child left
      // it (the profile can change under a running world when another tab switches it).
      if (placedFor !== profileId && !followsReset(profileId)) return;
      deps.store.write(profileId, areaId);
    },
    forgetOnReset() {
      const profileId = deps.profileId();
      if (profileId) deps.store.clear(profileId);
      // The model is at the village start again, whoever was placed before: the next child
      // to start is placed from their own memory.
      resetFrom = profileId;
      if (placedFor !== profileId) placedFor = undefined;
    },
    resetDidNotLand() {
      resetFrom = undefined;
    },
  };
}
