// M3D8 payload (written by export since two-child-profiles phase 1): M3D7's fields plus
//   p [learner, nickname] — the child the code was exported from.
// M3D8 also has its own level set (M3D8_LEVELS). M3D3_LEVELS stays frozen for M3D3–M3D7, so
// an M3D7 or older code that names a later level still drops it and imports the rest.
// An import still lands in the child chosen on the device (that child keeps its name and
// learner); the owner only lets the import dialog say whose code it is. M3D1–M3D7 carry no
// owner and decode exactly as shipped.
import type { GameSnapshot } from './progress-repository';
import {
  type Compact,
  isPlainObject,
  type SaveCodeAudio,
  type SaveCodeImport,
  snapshotToCompactFields,
} from './save-code-v2-payload';
import { M3D3_LEVELS } from './save-code-v3-payload';
import { compactV7FieldsToImport, snapshotToCompactV7 } from './save-code-v7-payload';
import { type LearnerKind, learnerOf } from './save-schema';

export interface SaveCodeOwner {
  learner: LearnerKind;
  nickname: string;
}

/** Every M3D7 level plus the Look workbook slot. */
export const M3D8_LEVELS: readonly string[] = [...M3D3_LEVELS, 'look-wb'];
const LEVEL_SET: ReadonlySet<string> = new Set(M3D8_LEVELS);

const MAX_NICKNAME_CHARS = 40;
// biome-ignore lint/suspicious/noControlCharactersInRegex: rejecting control characters is the point
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export function snapshotToCompactV8(snapshot: GameSnapshot, audio: SaveCodeAudio): Compact {
  const out = snapshotToCompactV7(snapshot, audio);
  const { l } = snapshotToCompactFields(snapshot, audio, LEVEL_SET);
  if (l) out.l = l;
  return { ...out, p: [learnerOf(snapshot.profile), snapshot.profile.nickname] };
}

function decodeOwner(raw: unknown): SaveCodeOwner | null {
  if (!Array.isArray(raw) || raw.length !== 2) return null;
  const [learner, nickname] = raw as unknown[];
  if (learner !== 'grade3' && learner !== 'grade1') return null;
  if (typeof nickname !== 'string' || nickname.length > MAX_NICKNAME_CHARS) return null;
  if (CONTROL_CHARS.test(nickname)) return null;
  return { learner, nickname };
}

/** Compact payload -> import + owner for a level set, or null for anything malformed. */
export function compactV8ToImportWithLevels(
  raw: unknown,
  levelSet: ReadonlySet<string>,
): { data: SaveCodeImport; owner: SaveCodeOwner } | null {
  if (!isPlainObject(raw)) return null;
  const { p, ...fields } = raw;
  const owner = decodeOwner(p);
  const data = owner && compactV7FieldsToImport(fields, levelSet);
  return owner && data ? { data, owner } : null;
}

/** Compact payload -> import + owner, or null for anything malformed (owner is required). */
export function compactV8ToImport(
  raw: unknown,
): { data: SaveCodeImport; owner: SaveCodeOwner } | null {
  return compactV8ToImportWithLevels(raw, LEVEL_SET);
}
