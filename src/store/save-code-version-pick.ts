// Which save-code version export writes, and the importer table decode dispatches
// through. Split out of the codec so a new version lands here, not in the framing code.
import type { GameSnapshot } from './progress-repository';
import { compactV2ToImport, type SaveCodeAudio, type SaveCodeImport } from './save-code-v2-payload';
import { compactV3ToImport } from './save-code-v3-payload';
import { compactV4ToImport } from './save-code-v4-payload';
import { compactV5ToImport } from './save-code-v5-payload';
import { compactV6ToImport } from './save-code-v6-payload';
import { compactV7ToImport } from './save-code-v7-payload';
import { compactV8ToImport, type SaveCodeOwner, snapshotToCompactV8 } from './save-code-v8-payload';
import {
  compactV9ToImport,
  exportableRewardLog,
  snapshotToCompactV9,
} from './save-code-v9-payload';
import {
  compactHasLookExStars,
  compactV10ToImport,
  hasLookExStars,
  snapshotToCompactV10,
} from './save-code-v10-payload';

/** A decoded code of a version that carries the whole snapshot (M3D2 and later). */
export type ImportedSaveCode =
  | { version: 2 | 3 | 4 | 5 | 6 | 7; data: SaveCodeImport }
  | { version: 8 | 9 | 10; data: SaveCodeImport; owner: SaveCodeOwner };

const IMPORTERS: Record<string, (compact: unknown) => SaveCodeImport | null> = {
  '2': compactV2ToImport,
  '3': compactV3ToImport,
  '4': compactV4ToImport,
  '5': compactV5ToImport,
  '6': compactV6ToImport,
  '7': compactV7ToImport,
};

/**
 * Compact payload -> import for its version: null for a malformed payload, undefined
 * for a version this table does not carry (the legacy M3D1 shape).
 */
export function importCompactVersion(
  version: number,
  compact: unknown,
): ImportedSaveCode | null | undefined | 'version' {
  if (version === 10) {
    // Export only writes M3D10 for look-ex stars; without them this is not a
    // shipped code, so it stays a version error rather than a partial import.
    if (!compactHasLookExStars(compact)) return 'version';
    const decoded = compactV10ToImport(compact);
    return decoded ? { version, ...decoded } : null;
  }
  if (version === 8 || version === 9) {
    const decoded = (version === 8 ? compactV8ToImport : compactV9ToImport)(compact);
    return decoded ? { version, ...decoded } : null;
  }
  const importer = IMPORTERS[String(version)];
  if (!importer) return undefined;
  const data = importer(compact);
  return data ? { version: version as 2 | 3 | 4 | 5 | 6 | 7, data } : null;
}

/**
 * What export writes: M3D10 when look-ex has stars, else M3D9 when there is a
 * reward log to carry (stored entries or an old-style pending purchase), else
 * the exact M3D8.
 */
export function currentSaveCodePayload(
  snapshot: GameSnapshot,
  audio: SaveCodeAudio,
): { version: 8 | 9 | 10; compact: unknown } {
  if (hasLookExStars(snapshot)) {
    return { version: 10, compact: snapshotToCompactV10(snapshot, audio) };
  }
  return exportableRewardLog(snapshot).length > 0
    ? { version: 9, compact: snapshotToCompactV9(snapshot, audio) }
    : { version: 8, compact: snapshotToCompactV8(snapshot, audio) };
}
