// M3D13 payload: M3D12's fields (the reward log and the stars of look-ex, grade-1 maths and
// grade-1 Vietnamese when there are any) with one more level slot, viet3, where every grade-3
// Vietnamese stage keeps its stars. Written only when viet3 has stars; without them export still
// writes the exact older code, so an older app meets this version only when there is grade-3
// Vietnamese progress it would otherwise silently drop. A claimed M3D13 with no viet3 stars stays
// a version error, as a claimed M3D12 with no viet1 stars does.
import type { GameSnapshot } from './progress-repository';
import type { Compact, SaveCodeAudio } from './save-code-v2-payload';
import {
  compactHasStarsOf,
  compactWithLogToImport,
  snapshotToCompactWithLevels,
} from './save-code-v10-payload';
import { M3D12_LEVELS } from './save-code-v12-payload';

/** Every M3D12 level plus the grade-3 Vietnamese slot. */
export const M3D13_LEVELS: readonly string[] = [...M3D12_LEVELS, 'viet3'];
const LEVEL_SET: ReadonlySet<string> = new Set(M3D13_LEVELS);

export const snapshotToCompactV13 = (snapshot: GameSnapshot, audio: SaveCodeAudio): Compact =>
  snapshotToCompactWithLevels(snapshot, audio, LEVEL_SET);

/** Whether a compact payload carries viet3 stars, as every written M3D13 does. */
export const compactHasViet3Stars = (raw: unknown): boolean => compactHasStarsOf(raw, 'viet3');

export const compactV13ToImport = (raw: unknown): ReturnType<typeof compactWithLogToImport> =>
  compactHasViet3Stars(raw) ? compactWithLogToImport(raw, LEVEL_SET) : null;
