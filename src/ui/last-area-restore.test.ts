// Whose spot the one player model stands on: a child is put at their remembered area the
// first time they start on a page, keeps their spot afterwards, and never inherits or
// overwrites another child's area — also across a reset, which moves the model and gives
// the profile a new id a moment later.
import { describe, expect, it } from 'vitest';
import { createLastAreaStore } from './last-area';
import { createLastAreaRestore } from './last-area-restore';

const CITY_GATE_FRONT = [58.5, 9.5];
const VILLAGE_START = [-6, 6];

function setup(remembered: Record<string, string> = {}) {
  const store = createLastAreaStore(null);
  for (const [profileId, areaId] of Object.entries(remembered)) store.write(profileId, areaId);
  const state = { profile: 'vu' as string | undefined, crossed: true, active: true };
  const placed: number[][] = [];
  const restore = createLastAreaRestore({
    profileId: () => state.profile,
    crossedBridge: () => state.crossed,
    worldActive: () => state.active,
    place: (x, z) => void placed.push([x, z]),
    store,
  });
  return { store, state, placed, restore };
}

describe('placing the child when the adventure starts', () => {
  it('leaves a fresh page alone when nothing is remembered', () => {
    const { placed, restore } = setup();
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([]);
  });

  it('puts the child at the gate of the remembered area', () => {
    const { placed, restore } = setup({ vu: 'city' });
    expect(restore.placeOnStart()).toBe(true);
    expect(placed).toEqual([CITY_GATE_FRONT]);
  });

  it('leaves a child who has not crossed the bridge at the village', () => {
    const { state, placed, restore } = setup({ vu: 'city' });
    state.crossed = false;
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([]);
  });

  it('does nothing before a profile is known, and places once it is', () => {
    const { state, placed, restore } = setup({ vu: 'city' });
    state.profile = undefined;
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([]);
    state.profile = 'vu';
    expect(restore.placeOnStart()).toBe(true);
    expect(placed).toEqual([CITY_GATE_FRONT]);
  });

  it('keeps the same child where they stand on later starts', () => {
    const { placed, restore } = setup({ vu: 'city' });
    restore.placeOnStart();
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([CITY_GATE_FRONT]);
  });

  it('moves another child with no memory to the village start, not the last spot', () => {
    const { state, placed, restore } = setup({ vu: 'city' });
    restore.placeOnStart();
    state.profile = 'my';
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([CITY_GATE_FRONT, VILLAGE_START]);
  });

  it('gives each child their own remembered area', () => {
    const { state, placed, restore } = setup({ vu: 'city', my: 'garden' });
    restore.placeOnStart();
    state.profile = 'my';
    expect(restore.placeOnStart()).toBe(true);
    state.profile = 'vu';
    expect(restore.placeOnStart()).toBe(true);
    expect(placed).toEqual([CITY_GATE_FRONT, [21.8, -4.1], CITY_GATE_FRONT]);
  });
});

describe('remembering the area the child walks into', () => {
  it('writes for the child who was placed, while the world is active', () => {
    const { store, restore } = setup();
    restore.placeOnStart();
    restore.remember('forest');
    expect(store.read('vu')).toBe('forest');
  });

  it('writes nothing before the child has been placed', () => {
    const { store, restore } = setup({ vu: 'city' });
    restore.remember('village');
    expect(store.read('vu')).toBe('city');
  });

  it('writes nothing while the world is not active', () => {
    const { store, state, restore } = setup({ vu: 'city' });
    restore.placeOnStart();
    state.active = false;
    restore.remember('village');
    expect(store.read('vu')).toBe('city');
  });

  it('writes nothing for a child who took over without starting (another tab switched)', () => {
    const { store, state, restore } = setup({ my: 'garden' });
    restore.placeOnStart();
    state.profile = 'my';
    restore.remember('tower');
    expect(store.read('my')).toBe('garden');
    expect(store.read('vu')).toBeUndefined();
  });
});

describe('a journey started over', () => {
  it('forgets only the resetting child and re-places the next child from their own memory', () => {
    const { store, state, placed, restore } = setup({ my: 'garden' });
    restore.placeOnStart();
    restore.remember('city');
    // The other child takes over without entering the world, then starts over: the reset
    // moves the shared player model to the village start.
    state.profile = 'my';
    restore.forgetOnReset();
    expect(store.read('my')).toBeUndefined();
    expect(store.read('vu')).toBe('city');
    state.profile = 'vu';
    expect(restore.placeOnStart()).toBe(true);
    expect(placed).toEqual([CITY_GATE_FRONT]);
    restore.remember('city');
    expect(store.read('vu')).toBe('city');
  });

  it('follows the new profile id a reset hands out while the child is already playing', () => {
    const { store, state, placed, restore } = setup();
    restore.placeOnStart();
    restore.forgetOnReset();
    // Play is pressed before the reset lands: still the old id.
    expect(restore.placeOnStart()).toBe(false);
    state.profile = 'vu-after-reset';
    restore.remember('garden');
    expect(store.read('vu-after-reset')).toBe('garden');
    // Back to the menu and in again: the child keeps their spot.
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([]);
  });

  it('follows the new profile id when it arrives before the child presses play', () => {
    const { store, state, placed, restore } = setup();
    restore.placeOnStart();
    restore.forgetOnReset();
    state.profile = 'vu-after-reset';
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([]);
    restore.remember('village');
    expect(store.read('vu-after-reset')).toBe('village');
  });

  it('places another child with their own memory right after the reset', () => {
    const { state, placed, restore } = setup({ my: 'garden' });
    restore.placeOnStart();
    restore.forgetOnReset();
    state.profile = 'my';
    expect(restore.placeOnStart()).toBe(true);
    expect(placed).toEqual([[21.8, -4.1]]);
  });

  it('follows no new id after a reset the store refused', () => {
    const { store, state, placed, restore } = setup();
    restore.placeOnStart();
    restore.forgetOnReset();
    restore.resetDidNotLand();
    restore.remember('city');
    // A save code imported later brings a new id: that journey opens at the village.
    state.profile = 'imported';
    restore.remember('tower');
    expect(store.read('imported')).toBeUndefined();
    expect(restore.placeOnStart()).toBe(false);
    expect(placed).toEqual([VILLAGE_START]);
  });

  it('does not treat a later child as the reset profile', () => {
    const { store, state, restore } = setup();
    restore.placeOnStart();
    restore.forgetOnReset();
    restore.placeOnStart();
    state.profile = 'vu-after-reset';
    restore.remember('garden');
    state.profile = 'my';
    restore.remember('tower');
    expect(store.read('my')).toBeUndefined();
  });
});
