// M3D10 payload: M3D9's fields (the reward log `rl` included when there is one)
// with its own level set (M3D10_LEVELS), so the look-ex book has a slot. Written
// only when look-ex has stars; without them export still writes the exact
// M3D8/M3D9 code, so an older app meets this version only when there is look-ex
// progress it would otherwise silently drop. A claimed M3D10 with no look-ex
// stars stays a version error: that rule is what keeps the shipped "version
// 10 is rejected" tests green, since those hand-written codes carry none.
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

export const snapshotToCompactV10 = (snapshot: GameSnapshot, audio: SaveCodeAudio): Compact =>
  snapshotToCompactWithLevels(snapshot, audio, LEVEL_SET);

/** The M3D9 fields (M3D8's when there is no log to carry) with the levels of `levelSet`. */
export function snapshotToCompactWithLevels(
  snapshot: GameSnapshot,
  audio: SaveCodeAudio,
  levelSet: ReadonlySet<string>,
): Compact {
  const out =
    exportableRewardLog(snapshot).length > 0
      ? snapshotToCompactV9(snapshot, audio)
      : snapshotToCompactV8(snapshot, audio);
  const { l } = snapshotToCompactFields(snapshot, audio, levelSet);
  if (l) out.l = l;
  return out;
}

/** Whether a compact payload carries look-ex stars, as every written M3D10 does. */
export const compactHasLookExStars = (raw: unknown): boolean => compactHasStarsOf(raw, 'look-ex');

/** Whether a compact payload carries stars of `levelId`, on any stage. */
export function compactHasStarsOf(raw: unknown, levelId: string): boolean {
  if (!isPlainObject(raw)) return false;
  const levels = isPlainObject(raw.l) ? raw.l[levelId] : undefined;
  if (Array.isArray(levels) && typeof levels[0] === 'number' && levels[0] > 0) return true;
  const stageStars = isPlainObject(raw.t) ? raw.t[levelId] : undefined;
  return Array.isArray(stageStars) && stageStars.some((s) => typeof s === 'number' && s > 0);
}

export const compactV10ToImport = (raw: unknown): ReturnType<typeof compactWithLogToImport> =>
  compactHasLookExStars(raw) ? compactWithLogToImport(raw, LEVEL_SET) : null;

/** Compact payload, with or without a log, -> import + owner for a level set. */
export function compactWithLogToImport(
  raw: unknown,
  levelSet: ReadonlySet<string>,
): ReturnType<typeof compactV8ToImportWithLevels> {
  if (!isPlainObject(raw)) return null;
  const { rl, ...fields } = raw;
  const rewardLog = rl === undefined ? undefined : decodeRewardLog(rl);
  if (rl !== undefined && !rewardLog) return null;
  const decoded = compactV8ToImportWithLevels(fields, levelSet);
  if (!decoded) return null;
  if (!rewardLog) return decoded;
  return { ...decoded, data: { ...decoded.data, records: { ...decoded.data.records, rewardLog } } };
}
