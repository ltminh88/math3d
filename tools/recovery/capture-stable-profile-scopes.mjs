// The profile id is a fresh random UUID on every render, and the last-run lists key their
// scopes by it (`<uuid>:milo`). Captures replace that prefix with `<profile>` so two renders
// of the same build match; the scope names and fingerprint lists stay compared exactly.
// The last-area map is keyed by the bare profile id (`{"<uuid>":"city"}`) and gets the same
// treatment; the area stays compared exactly.
const LAST_RUN_ITEMS_KEY = 'math3d.lastRunItems';
const LAST_AREA_KEY = 'math3d.lastArea';
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const PROFILE_SCOPE = new RegExp(`"${UUID}:`, 'g');
const PROFILE_KEY = new RegExp(`"${UUID}":`, 'g');

/** A localStorage value as captured: profile ids in per-profile keys made stable. */
export function stableStoredValue(key, value) {
  if (key === LAST_RUN_ITEMS_KEY) return value.replace(PROFILE_SCOPE, '"<profile>:');
  if (key === LAST_AREA_KEY) return value.replace(PROFILE_KEY, '"<profile>":');
  return value;
}

/** A `{ key: value }` localStorage snapshot with stable profile scopes. */
export function stableStorage(storage) {
  return Object.fromEntries(
    Object.entries(storage).map(([key, value]) => [key, stableStoredValue(key, value)]),
  );
}

/** The write log (`['set', key, value]`, `['remove', key]`, `['clear']`) with stable profile scopes. */
export function stableStorageWrites(writes) {
  return writes?.map((entry) =>
    entry[0] === 'set' ? ['set', entry[1], stableStoredValue(entry[1], entry[2])] : entry,
  );
}
