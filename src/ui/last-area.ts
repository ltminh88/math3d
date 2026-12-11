// The area a child last stood in, remembered on this device per profile, and the safe place
// to stand when the game opens there again. Device-only like the run start counter
// (run-start-seed.ts): its own localStorage key, never in a save code or the store snapshot.
// Only the area id is kept, not a coordinate: the child comes back at the front of that
// area's gate, which the gate placement keeps on free ground. Storage is re-read before
// every write so two tabs never drop each other's profiles; blocked or full storage falls
// back to memory. Only the profiles written last are kept, so ids a reset or an import left
// behind do not pile up.
import { anyRegionById } from '../config/expansion-region-lookup';
import { LEVEL_GATES } from '../config/level-gate-config';
import { deviceStorage, type StartCountStorage } from '../learning/run-start-seed';
import { gateFrontPoint } from '../levels/shared/level-gate-builder';

export const LAST_AREA_STORAGE_KEY = 'math3d.lastArea';
/** Profiles kept, the one written longest ago dropped first: two children and many resets fit. */
export const LAST_AREA_PROFILES_KEPT = 20;

export interface LastAreaStore {
  read(profileId: string): string | undefined;
  write(profileId: string, areaId: string): void;
  clear(profileId: string): void;
  /** Tries again to store the profiles a refused write left behind; kept ones leave the set. */
  flushUnsaved(): void;
}

type Areas = Map<string, string>;

/** The stored areas by profile; `null` when storage cannot be read, empty when it is damaged. */
function readAreas(storage: StartCountStorage): Areas | null {
  let raw: string | null;
  try {
    raw = storage.getItem(LAST_AREA_STORAGE_KEY);
  } catch {
    return null;
  }
  const areas: Areas = new Map();
  if (raw === null) return areas;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return areas;
    for (const [profileId, areaId] of Object.entries(parsed)) {
      if (typeof areaId === 'string') areas.set(profileId, areaId);
    }
  } catch {
    return areas;
  }
  return areas;
}

/** False when storage refused the write (blocked or full). */
function writeAreas(storage: StartCountStorage, areas: Areas): boolean {
  try {
    storage.setItem(LAST_AREA_STORAGE_KEY, JSON.stringify(Object.fromEntries(areas)));
    return true;
  } catch {
    return false;
  }
}

/** Moves the profile to the newest place and drops the oldest ones past the cap. */
function setNewest(areas: Areas, profileId: string, areaId: string): void {
  areas.delete(profileId);
  areas.set(profileId, areaId);
  for (const oldest of areas.keys()) {
    if (areas.size <= LAST_AREA_PROFILES_KEPT) break;
    areas.delete(oldest);
  }
}

export function createLastAreaStore(
  storage: StartCountStorage | null = deviceStorage(),
): LastAreaStore {
  const memory: Areas = new Map();
  /** Profiles whose newest value storage refused: memory is the truth for them on this page. */
  const unsaved = new Set<string>();
  /** Writes the memory values of the refused profiles back into a fresh read: a value still
   *  held in memory lands again, a profile cleared since leaves storage too. */
  const applyUnsaved = (stored: Areas): void => {
    for (const profileId of unsaved) {
      const areaId = memory.get(profileId);
      if (areaId === undefined) stored.delete(profileId);
      else setNewest(stored, profileId, areaId);
    }
  };
  const flush = (): void => {
    if (!storage || unsaved.size === 0) return;
    const stored = readAreas(storage);
    if (!stored) return;
    applyUnsaved(stored);
    if (writeAreas(storage, stored)) unsaved.clear();
  };
  const update = (profileId: string, change: (areas: Areas) => void): void => {
    change(memory);
    const stored = storage ? readAreas(storage) : null;
    if (!storage) return;
    if (!stored) {
      // The read was refused, so this change never reached storage: keep the profile
      // unsaved so the next write or flush retries it. No storage at all stays as is.
      unsaved.add(profileId);
      return;
    }
    change(stored);
    // The next touch of storage is the retry for the refused profiles: their memory values
    // land with this write, or stay unsaved for the next one.
    applyUnsaved(stored);
    if (writeAreas(storage, stored)) unsaved.clear();
    else unsaved.add(profileId);
  };
  return {
    read(profileId) {
      const stored = storage ? readAreas(storage) : null;
      return stored && !unsaved.has(profileId) ? stored.get(profileId) : memory.get(profileId);
    },
    write(profileId, areaId) {
      update(profileId, (areas) => setNewest(areas, profileId, areaId));
    },
    clear(profileId) {
      update(profileId, (areas) => areas.delete(profileId));
    },
    flushUnsaved() {
      flush();
    },
  };
}

/**
 * Where the child stands when the game opens in a remembered area: the front of the area's
 * first gate. Undefined means the village start: for the village itself, an unknown or
 * missing area, and every area until the child has crossed the bridge. Before that the far
 * bank cannot be reached, and a fresh journey must not open across the river; the areas on
 * the village bank (the islands, the cave, the market) follow the same rule to keep it one.
 */
export function areaSpawnPoint(
  areaId: string | undefined,
  crossedBridge: boolean,
): { x: number; z: number } | undefined {
  if (!crossedBridge || !areaId || areaId === 'village') return undefined;
  const area = anyRegionById(areaId);
  const gate = area ? LEVEL_GATES.find((g) => g.regionId === area.id) : undefined;
  return gate ? gateFrontPoint(gate) : undefined;
}
