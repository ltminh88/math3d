// The area a child last stood in, remembered on this device per profile, and the safe place
// to stand when the game opens there again. Device-only like the run start counter
// (run-start-seed.ts): its own localStorage key, never in a save code or the store snapshot.
// Only the area id is kept, not a coordinate: the child comes back at the front of that
// area's gate, which the gate placement keeps on free ground. Storage is re-read before
// every write so two tabs never drop each other's profiles; blocked or full storage falls
// back to memory.
import { anyRegionById } from '../config/expansion-region-lookup';
import { LEVEL_GATES } from '../config/level-gate-config';
import { deviceStorage, type StartCountStorage } from '../learning/run-start-seed';
import { gateFrontPoint } from '../levels/shared/level-gate-builder';

export const LAST_AREA_STORAGE_KEY = 'math3d.lastArea';

export interface LastAreaStore {
  read(profileId: string): string | undefined;
  write(profileId: string, areaId: string): void;
  clear(profileId: string): void;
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

function writeAreas(storage: StartCountStorage, areas: Areas): void {
  try {
    storage.setItem(LAST_AREA_STORAGE_KEY, JSON.stringify(Object.fromEntries(areas)));
  } catch {
    // Blocked or full storage: the memory copy still serves this page.
  }
}

export function createLastAreaStore(
  storage: StartCountStorage | null = deviceStorage(),
): LastAreaStore {
  const memory: Areas = new Map();
  const update = (change: (areas: Areas) => void): void => {
    change(memory);
    const stored = storage ? readAreas(storage) : null;
    if (!storage || !stored) return;
    change(stored);
    writeAreas(storage, stored);
  };
  return {
    read(profileId) {
      const stored = storage ? readAreas(storage) : null;
      return stored ? stored.get(profileId) : memory.get(profileId);
    },
    write(profileId, areaId) {
      update((areas) => areas.set(profileId, areaId));
    },
    clear(profileId) {
      update((areas) => areas.delete(profileId));
    },
  };
}

/**
 * Where the child stands when the game opens in a remembered area: the front of the area's
 * first gate. Undefined means the village start: for the village itself, an unknown or
 * missing area, and every area until the child has crossed the bridge (before that the far
 * bank cannot be reached, and a fresh journey must not open across the river).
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
