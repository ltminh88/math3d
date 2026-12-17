// M3D10 payload: M3D9's fields (the reward log `rl` included when there is one)
// with its own level set (M3D10_LEVELS), so the look-ex book has a slot. Written
// only when look-ex has stars; without them export still writes the exact
// M3D8/M3D9 code, so an older app meets this version only when there is look-ex
// progress it would otherwise silently drop. A claimed M3D10 with no look-ex
// stars is not a code export ever writes and stays a version error, the same
// way an M3D9 code must carry its log.
import type { GameSnapshot } from './progress-repository';
import {
  type Compact,
  isPlainObject,
  type SaveCodeAudio,
  snapshotToCompactFields,
} from './save-code-v2-payload';
import {
  compactV8ToImportWithLevels,
  M3D8_LEVELS,
  snapshotToCompactV8,
} from './save-code-v8-payload';
import { decodeRewardLog, exportableRewardLog, snapshotToCompactV9 } from './save-code-v9-payload';

/** Every M3D8 level plus the Look Extra slot. */
export const M3D10_LEVELS: readonly string[] = [...M3D8_LEVELS, 'look-ex'];
const LEVEL_SET: ReadonlySet<string> = new Set(M3D10_LEVELS);

/** Whether the snapshot has look-ex progress export must not drop. */
export function hasLookExStars(snapshot: GameSnapshot): boolean {
  const entry = snapshot.levelProgress['look-ex'];
  return !!entry && (entry.stars > 0 || (entry.stageStars ?? []).some((s) => s > 0));
}

export function snapshotToCompactV10(snapshot: GameSnapshot, audio: SaveCodeAudio): Compact {
  const out =
    exportableRewardLog(snapshot).length > 0
      ? snapshotToCompactV9(snapshot, audio)
      : snapshotToCompactV8(snapshot, audio);
  const { l } = snapshotToCompactFields(snapshot, audio, LEVEL_SET);
  if (l) out.l = l;
  return out;
}

/** Whether a compact payload carries look-ex stars, as every written M3D10 does. */
export function compactHasLookExStars(raw: unknown): boolean {
  if (!isPlainObject(raw)) return false;
  const levels = isPlainObject(raw.l) ? raw.l['look-ex'] : undefined;
  if (Array.isArray(levels) && typeof levels[0] === 'number' && levels[0] > 0) return true;
  const stageStars = isPlainObject(raw.t) ? raw.t['look-ex'] : undefined;
  return Array.isArray(stageStars) && stageStars.some((s) => typeof s === 'number' && s > 0);
}

export function compactV10ToImport(raw: unknown): ReturnType<typeof compactV8ToImportWithLevels> {
  if (!isPlainObject(raw) || !compactHasLookExStars(raw)) return null;
  const { rl, ...fields } = raw;
  const rewardLog = rl === undefined ? undefined : decodeRewardLog(rl);
  if (rl !== undefined && !rewardLog) return null;
  const decoded = compactV8ToImportWithLevels(fields, LEVEL_SET);
  if (!decoded) return null;
  if (!rewardLog) return decoded;
  return { ...decoded, data: { ...decoded.data, records: { ...decoded.data.records, rewardLog } } };
}
