// The area a child last stood in is remembered on the device, per profile, and turned into a
// safe place to stand: the front of that area's gate, never a raw coordinate.
import { Group, Mesh, Scene } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { allRegions, areaAt } from '../config/expansion-region-lookup';
import { LEVEL_GATES } from '../config/level-gate-config';
import { SHOP_STALL } from '../config/regions';
import { RIVER } from '../config/world-constants';
import type { ObstacleCircle } from '../world/world-build-context';
import { buildWorldScene, type WorldBuildTargets } from '../world/world-build-pipeline';
import { areaSpawnPoint, createLastAreaStore, LAST_AREA_STORAGE_KEY } from './last-area';

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const blockedStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

/** The obstacle circles the game holds: the built world plus the gates and the shop stall. */
function gameObstacles(): ObstacleCircle[] {
  const context = new Proxy(
    { measureText: () => ({ width: 10 }) },
    { get: (target, key) => (key in target ? target[key as 'measureText'] : () => undefined) },
  );
  vi.stubGlobal('document', {
    createElement: () => ({ width: 0, height: 0, getContext: () => context }),
  });
  const ctx: WorldBuildTargets = {
    scene: new Scene(),
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
    player: new Group(),
    milo: new Group(),
    bridge: new Group(),
    clouds: [],
    sky: new Mesh(),
    lowPower: false,
  };
  buildWorldScene(ctx);
  // Each gate: a post on each side and the portal between them (level-gate-builder.ts).
  for (const gate of LEVEL_GATES) {
    for (const [dx, radius] of [
      [-1.3, 0.3],
      [0, 0.95],
      [1.3, 0.3],
    ] as const) {
      ctx.obstacles.push({
        x: gate.position[0] + dx * Math.cos(gate.facing),
        z: gate.position[1] - dx * Math.sin(gate.facing),
        radius,
      });
    }
  }
  ctx.obstacles.push({ x: SHOP_STALL.position[0], z: SHOP_STALL.position[1], radius: 1.5 });
  return ctx.obstacles;
}

describe('last area store', () => {
  it('reads back the area written for a profile', () => {
    const storage = fakeStorage();
    createLastAreaStore(storage).write('vu', 'city');
    expect(createLastAreaStore(storage).read('vu')).toBe('city');
  });

  it('keeps two children apart', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'city');
    store.write('my', 'garden');
    store.write('vu', 'tower');
    expect(store.read('vu')).toBe('tower');
    expect(store.read('my')).toBe('garden');
    expect(store.read('nobody')).toBeUndefined();
  });

  it('forgets one profile without touching the other', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'city');
    store.write('my', 'garden');
    store.clear('vu');
    expect(createLastAreaStore(storage).read('vu')).toBeUndefined();
    expect(createLastAreaStore(storage).read('my')).toBe('garden');
  });

  it('reads nothing from damaged data and still writes over it', () => {
    for (const raw of ['{not json', '[1,2]', '"city"', 'null', '{"vu":42}']) {
      const storage = fakeStorage({ [LAST_AREA_STORAGE_KEY]: raw });
      const store = createLastAreaStore(storage);
      expect(store.read('vu'), raw).toBeUndefined();
      store.write('vu', 'forest');
      expect(createLastAreaStore(storage).read('vu'), raw).toBe('forest');
    }
  });

  it('serves the newest area when storage stops taking writes', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'forest');
    storage.setItem = () => {
      throw new Error('quota');
    };
    store.write('vu', 'city');
    expect(store.read('vu')).toBe('city');
    store.clear('vu');
    expect(store.read('vu')).toBeUndefined();
  });

  it('keeps the twenty profiles written last', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    for (let i = 0; i < 25; i++) store.write(`p${i}`, 'city');
    store.write('p5', 'tower');
    expect(Object.keys(JSON.parse(storage.data.get(LAST_AREA_STORAGE_KEY) ?? '{}'))).toHaveLength(
      20,
    );
    expect(store.read('p4')).toBeUndefined();
    expect(store.read('p5')).toBe('tower');
    expect(store.read('p24')).toBe('city');
    store.write('p25', 'city');
    expect(store.read('p6')).toBeUndefined();
    expect(store.read('p5')).toBe('tower');
  });

  it('falls back to memory when storage is blocked or missing', () => {
    for (const storage of [blockedStorage, null]) {
      const store = createLastAreaStore(storage);
      expect(store.read('vu')).toBeUndefined();
      store.write('vu', 'city');
      expect(store.read('vu')).toBe('city');
      store.clear('vu');
      expect(store.read('vu')).toBeUndefined();
    }
  });

  it('retries a refused profile on the next write for another profile', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'forest');
    const workingSetItem = storage.setItem;
    storage.setItem = () => {
      throw new Error('quota');
    };
    store.write('vu', 'city');
    expect(store.read('vu')).toBe('city');
    storage.setItem = workingSetItem;
    store.write('my', 'garden');
    expect(createLastAreaStore(storage).read('vu')).toBe('city');
    expect(createLastAreaStore(storage).read('my')).toBe('garden');
  });

  it('retries the refused profiles when asked, and drops the ones that land', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'forest');
    const workingSetItem = storage.setItem;
    storage.setItem = () => {
      throw new Error('quota');
    };
    store.write('vu', 'city');
    store.write('my', 'garden');
    storage.setItem = workingSetItem;
    store.flushUnsaved();
    expect(createLastAreaStore(storage).read('vu')).toBe('city');
    expect(createLastAreaStore(storage).read('my')).toBe('garden');
    storage.setItem = () => {
      throw new Error('quota');
    };
    store.clear('vu');
    expect(store.read('vu')).toBeUndefined();
    storage.setItem = workingSetItem;
    store.flushUnsaved();
    expect(createLastAreaStore(storage).read('vu')).toBeUndefined();
    expect(createLastAreaStore(storage).read('my')).toBe('garden');
  });

  it('retries a profile when storage refuses the read during the write', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    store.write('vu', 'forest');
    const workingGetItem = storage.getItem;
    storage.getItem = () => {
      throw new Error('blocked');
    };
    store.write('vu', 'city');
    expect(store.read('vu')).toBe('city');
    storage.getItem = workingGetItem;
    store.flushUnsaved();
    expect(createLastAreaStore(storage).read('vu')).toBe('city');
  });

  it('keeps the refused profiles when the retry is refused too', () => {
    const storage = fakeStorage();
    const store = createLastAreaStore(storage);
    const workingSetItem = storage.setItem;
    storage.setItem = () => {
      throw new Error('quota');
    };
    store.write('vu', 'city');
    expect(store.read('vu')).toBe('city');
    store.flushUnsaved();
    expect(store.read('vu')).toBe('city');
    storage.setItem = workingSetItem;
    store.flushUnsaved();
    expect(createLastAreaStore(storage).read('vu')).toBe('city');
  });
});

describe('area spawn point', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is the front of the area gate once the child has crossed the bridge', () => {
    expect(areaSpawnPoint('city', true)).toEqual({ x: 58.5, z: 9.5 });
  });

  it('is nothing for the village, an unknown area or no area: the child starts at the village', () => {
    expect(areaSpawnPoint('village', true)).toBeUndefined();
    expect(areaSpawnPoint('atlantis', true)).toBeUndefined();
    expect(areaSpawnPoint(undefined, true)).toBeUndefined();
    expect(areaSpawnPoint('', true)).toBeUndefined();
  });

  it('is nothing for any area until the child has crossed the bridge', () => {
    for (const area of allRegions())
      expect(areaSpawnPoint(area.id, false), area.id).toBeUndefined();
  });

  it('puts the child inside the remembered area, on free ground, for every area', () => {
    const obstacles = gameObstacles();
    const playerRadius = 0.35;
    for (const area of allRegions().filter((a) => a.id !== 'village')) {
      const point = areaSpawnPoint(area.id, true);
      expect(point, area.id).toBeDefined();
      if (!point) continue;
      expect(areaAt(point.x, point.z).id, area.id).toBe(area.id);
      const inRiver = point.x > RIVER.riverMin - 0.3 && point.x < RIVER.riverMax + 0.3;
      expect(inRiver, `${area.id} in the river`).toBe(false);
      for (const o of obstacles) {
        const gap = Math.hypot(point.x - o.x, point.z - o.z) - o.radius - playerRadius;
        expect(gap, `${area.id} against (${o.x}, ${o.z}, r ${o.radius})`).toBeGreaterThan(0);
      }
    }
  });
});
