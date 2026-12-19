// The value-check scene drawings behind a dynamic import, so lessons without that kind
// never download or parse them. The chunk stays in the service-worker precache, so a
// device that installed the game still plays offline; only the eager bundle shrinks.
// Callers preload when a run's script holds a value-check slot or a pack with value-check
// items joins, and the round awaits the load (one retry) before mounting the board.
import type { valueCheckSceneSvg } from './value-check-scene-art';

export type ValueCheckArt = typeof valueCheckSceneSvg;

let loaded: ValueCheckArt | null = null;
let loading: Promise<ValueCheckArt> | null = null;

function startLoad(): Promise<ValueCheckArt> {
  loading ??= import('./value-check-scene-art').then(
    (module) => {
      loaded = module.valueCheckSceneSvg;
      return loaded;
    },
    (error: unknown) => {
      // A failed load must not poison later tries (a new deploy renames the chunk).
      loading = null;
      throw error;
    },
  );
  return loading;
}

/** Start loading the drawings in the background; failures surface at the round instead. */
export function preloadValueCheckArt(): void {
  void startLoad().catch(() => {});
}

/** The drawings when already loaded, so a board can paint its scenes synchronously. */
export function loadedValueCheckArt(): ValueCheckArt | null {
  return loaded;
}

/**
 * The drawings, awaiting the preload and retrying once after a failure. Null when both
 * tries fail: the round then plays its sentence-builder fallback, never a blank board.
 */
export async function ensureValueCheckArt(): Promise<ValueCheckArt | null> {
  if (loaded) return loaded;
  try {
    return await startLoad();
  } catch {
    try {
      return await startLoad();
    } catch {
      return null;
    }
  }
}
