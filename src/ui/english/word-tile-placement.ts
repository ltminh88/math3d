// Where the tile widget's help and reveal put tiles (pure). Tiles are told apart by id, never by
// their text, so a word with a repeated letter ("ball") places each "l" tile once.

/** The tile ids of every slot that already holds its right text. */
function rightTiles(
  target: readonly string[],
  tiles: readonly string[],
  slots: readonly (number | null)[],
): Set<number> {
  const right = new Set<number>();
  for (const [slot, tile] of slots.entries()) {
    if (tile !== null && tiles[tile] === target[slot]) right.add(tile);
  }
  return right;
}

/**
 * The next help move: the first slot whose tile is missing or wrong gets a tile with its text,
 * taken from the bank first, else from a slot where it is wrong. Null when every slot is right.
 */
export function helpPlacement(
  target: readonly string[],
  tiles: readonly string[],
  slots: readonly (number | null)[],
): { slot: number; tile: number } | null {
  const slot = target.findIndex((text, i) => {
    const tile = slots[i] ?? null;
    return tile === null || tiles[tile] !== text;
  });
  if (slot < 0) return null;
  const right = rightTiles(target, tiles, slots);
  const placed = new Set(slots.filter((t): t is number => t !== null));
  const candidates = tiles
    .map((text, tile) => ({ text, tile }))
    .filter(({ text, tile }) => text === target[slot] && !right.has(tile));
  const fromBank = candidates.find(({ tile }) => !placed.has(tile));
  const pick = fromBank ?? candidates[0];
  return pick ? { slot, tile: pick.tile } : null;
}

/** The tile id for every slot when the answer is shown: each tile used once. */
export function revealPlacement(target: readonly string[], tiles: readonly string[]): number[] {
  const used = new Set<number>();
  return target.map((text) => {
    const tile = tiles.findIndex((t, id) => t === text && !used.has(id));
    used.add(tile);
    return tile;
  });
}
