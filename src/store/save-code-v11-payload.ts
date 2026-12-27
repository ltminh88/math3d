// M3D11 payload: M3D10's fields (the reward log and the look-ex stars when there are any) with
// one more level slot, math1, where every grade-1 maths stage keeps its stars. Written only when
// math1 has stars; without them export still writes the exact M3D8/M3D9/M3D10 code, so an older
// app meets this version only when there is grade-1 maths progress it would otherwise silently
// drop. A claimed M3D11 with no math1 stars stays a version error, as a claimed M3D10 with no
// look-ex stars does.
import type { GameSnapshot } from './progress-repository';
import type { Compact, SaveCodeAudio } from './save-code-v2-payload';
import {
  compactHasStarsOf,
  compactWithLogToImport,
  M3D10_LEVELS,
  snapshotToCompactWithLevels,
} from './save-code-v10-payload';

/** Every M3D10 level plus the grade-1 maths slot. */
export const M3D11_LEVELS: readonly string[] = [...M3D10_LEVELS, 'math1'];
const LEVEL_SET: ReadonlySet<string> = new Set(M3D11_LEVELS);

export const snapshotToCompactV11 = (snapshot: GameSnapshot, audio: SaveCodeAudio): Compact =>
  snapshotToCompactWithLevels(snapshot, audio, LEVEL_SET);

/** Whether a compact payload carries math1 stars, as every written M3D11 does. */
export const compactHasMath1Stars = (raw: unknown): boolean => compactHasStarsOf(raw, 'math1');

export const compactV11ToImport = (raw: unknown): ReturnType<typeof compactWithLogToImport> =>
  compactHasMath1Stars(raw) ? compactWithLogToImport(raw, LEVEL_SET) : null;
