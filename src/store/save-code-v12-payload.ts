// M3D12 payload: M3D11's fields (the reward log and the look-ex stars when there are any)
// with one more level slot, viet1, where every grade-1 Vietnamese stage keeps its stars.
// Written only when viet1 has stars; without them export still writes the exact
// M3D8/M3D9/M3D10/M3D11 code, so an older app meets this version only when there is
// grade-1 Vietnamese progress it would otherwise silently drop. A claimed M3D12 with no
// viet1 stars stays a version error, as a claimed M3D11 with no math1 stars does.
import type { GameSnapshot } from './progress-repository';
import type { Compact, SaveCodeAudio } from './save-code-v2-payload';
import {
  compactHasStarsOf,
  compactWithLogToImport,
  snapshotToCompactWithLevels,
} from './save-code-v10-payload';
import { M3D11_LEVELS } from './save-code-v11-payload';

/** Every M3D11 level plus the grade-1 Vietnamese slot. */
export const M3D12_LEVELS: readonly string[] = [...M3D11_LEVELS, 'viet1'];
const LEVEL_SET: ReadonlySet<string> = new Set(M3D12_LEVELS);

export const snapshotToCompactV12 = (snapshot: GameSnapshot, audio: SaveCodeAudio): Compact =>
  snapshotToCompactWithLevels(snapshot, audio, LEVEL_SET);

/** Whether a compact payload carries viet1 stars, as every written M3D12 does. */
export const compactHasViet1Stars = (raw: unknown): boolean => compactHasStarsOf(raw, 'viet1');

export const compactV12ToImport = (raw: unknown): ReturnType<typeof compactWithLogToImport> =>
  compactHasViet1Stars(raw) ? compactWithLogToImport(raw, LEVEL_SET) : null;
