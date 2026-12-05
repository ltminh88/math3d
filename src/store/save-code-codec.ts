// Save codes: progress as text a child or parent can paste on another device or domain.
//   M3D<version>-<base64url(compact JSON)>-<CRC32 of the base64url payload, 8 hex>
// M3D1 (old): the legacy v1 save (xp, coins, bridge, meta, x facts + Leitner boxes); still
// decoded exactly as before. M3D2: the whole store snapshot, incl. levels and cosmetics
// (save-code-v2-payload.ts), still decoded as shipped. M3D3 (chapter 2): M3D2's fields for the
// chapter-2 levels plus skill stats (save-code-v3-payload.ts), still decoded as shipped.
// M3D4 (written until phase 03): M3D3's fields plus stage stars (`t`) and the daily fields
// (`d`) (save-code-v4-payload.ts). M3D5 (written until phase 23): the same fields as M3D4,
// but decoding is lenient — a well-formed skill/level id that is not in the catalog/level
// set yet is dropped, not rejected (save-code-v5-payload.ts), so one version covers all
// future family ids and chapter-3 levels. M3D6 (written now, phase 23): the same fields
// as M3D5, but `e` carries the multi-equip model ({vlm, avatar, decor}); an M3D5 code's
// old {slot: id} map decodes to the same model (save-code-v6-payload.ts). M3D7 (written
// now, expansion Phase 0): the same fields as M3D6, but the stage-star cap moves from 8
// to 64 so the two English books can grow to 49/52 stages (save-code-v7-payload.ts).
// M3D8 (written now, two-child-profiles phase 1): M3D7's fields plus the child the code
// belongs to (`p`, save-code-v8-payload.ts) and its own level set (M3D8_LEVELS); a nickname
// may be non-ASCII, so the JSON has \u escapes (byte-identical for all-ASCII older payloads).
// M3D9 (written when the child has a real-reward log): M3D8's fields plus the log (`rl`,
// save-code-v9-payload.ts); with no log to carry export still writes the identical M3D8 code.
// The checksum catches typos and truncation. A code is progress, not a credential: it
// holds no secret, and every decoded field is validated.
import { mulKey } from '../learning/fact-key';
import { decodeSaveV1 } from '../save/save-storage';
import type { SaveV1 } from '../save/save-types';
import { mapSaveV1ToProgress } from './legacy-save-import';
import type { GameSnapshot } from './progress-repository';
import { compactToSaveV1Json, saveV1ToCompact } from './save-code-compact-json';
import {
  compactV2ToImport,
  type SaveCodeAudio,
  type SaveCodeImport,
  snapshotToCompactV2,
} from './save-code-v2-payload';
import { compactV3ToImport, snapshotToCompactV3 } from './save-code-v3-payload';
import { compactV4ToImport, snapshotToCompactV4 } from './save-code-v4-payload';
import { compactV5ToImport, snapshotToCompactV5 } from './save-code-v5-payload';
import { compactV6ToImport, snapshotToCompactV6 } from './save-code-v6-payload';
import { compactV7ToImport, snapshotToCompactV7 } from './save-code-v7-payload';
import { compactV8ToImport, type SaveCodeOwner, snapshotToCompactV8 } from './save-code-v8-payload';
import {
  compactV9ToImport,
  exportableRewardLog,
  snapshotToCompactV9,
} from './save-code-v9-payload';

export type { SaveCodeOwner } from './save-code-v8-payload';

/** Version written by export when there is no reward log (M3D9 otherwise). */
export const SAVE_CODE_VERSION = 8;
const PREFIX = 'M3D';
/**
 * Refuse anything longer before decoding. The cap only blocks huge pasted input
 * before decode; it must stay above the longest code the game itself can write —
 * a full save at the M3D5 tuple cap is ~52 KB (512 skill tuples, see
 * save-code-v5.test.ts), so the cap matches MAX_SKILL_TUPLES = 512.
 */
export const MAX_SAVE_CODE_CHARS = 65536;
const CODE_PATTERN = /^M3D(\d+)-([A-Za-z0-9_-]+)-([0-9a-f]{8})$/;

export type SaveCodeErrorReason =
  | 'format'
  | 'prefix'
  | 'version'
  | 'checksum'
  | 'payload'
  | 'too-long';

export class SaveCodeError extends Error {
  constructor(readonly reason: SaveCodeErrorReason) {
    super(`Invalid save code: ${reason}`);
    this.name = 'SaveCodeError';
  }
}

export type DecodedSaveCode =
  | {
      version: 1;
      save: SaveV1;
      /** Leitner box per fact key carried by the code (absent for facts without one). */
      boxes: Record<string, number>;
    }
  | { version: 2 | 3 | 4 | 5 | 6 | 7; data: SaveCodeImport }
  | { version: 8 | 9; data: SaveCodeImport; owner: SaveCodeOwner };

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

/** CRC-32 (IEEE) of an ASCII string as 8 lowercase hex digits. */
export function crc32Hex(text: string): string {
  let crc = 0xffffffff;
  for (let i = 0; i < text.length; i++) {
    crc = (CRC_TABLE[(crc ^ text.charCodeAt(i)) & 0xff] as number) ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

const toBase64Url = (ascii: string): string =>
  btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (payload: string): string =>
  atob(payload.replace(/-/g, '+').replace(/_/g, '/'));

/** JSON with every non-ASCII character as a \u escape, so btoa accepts it. */
const asciiJson = (value: unknown): string =>
  JSON.stringify(value).replace(
    /[\u0080-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );

function frame(version: number, compact: unknown): string {
  const payload = toBase64Url(asciiJson(compact));
  return `${PREFIX}${version}-${payload}-${crc32Hex(payload)}`;
}

/** Encodes an old-format M3D1 code (v1 save plus optional Leitner boxes per fact key). */
export function encodeSaveCode(save: SaveV1, boxes: Readonly<Record<string, number>>): string {
  return frame(1, saveV1ToCompact(save, boxes));
}

/** Encodes an M3D2 code (kept for tests and fixtures; export writes M3D7). */
export const encodeSaveCodeV2 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(2, snapshotToCompactV2(snapshot, audio));

/** Encodes an M3D3 code (kept for tests and fixtures; export writes M3D7). */
export const encodeSaveCodeV3 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(3, snapshotToCompactV3(snapshot, audio));

/** Encodes an M3D4 code (kept for tests and fixtures; export writes M3D7). */
export const encodeSaveCodeV4 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(4, snapshotToCompactV4(snapshot, audio));

/** Encodes an M3D5 code (kept for tests and fixtures; export writes M3D7). */
export const encodeSaveCodeV5 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(5, snapshotToCompactV5(snapshot, audio));

/** Encodes an M3D6 code (kept for tests and fixtures; export writes M3D7). */
export const encodeSaveCodeV6 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(6, snapshotToCompactV6(snapshot, audio));

/** Encodes the current M3D7 code: the same fields as M3D6, with the stage-star cap at 64. */
export const encodeSaveCodeV7 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(7, snapshotToCompactV7(snapshot, audio));

/** Encodes the current M3D8 code: M3D7's fields plus the exporting child (learner, nickname). */
export const encodeSaveCodeV8 = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  frame(8, snapshotToCompactV8(snapshot, audio));

/** What export writes: M3D9 when there is a reward log to carry (stored entries or an
 * old-style pending purchase), else the exact M3D8. */
export const encodeSaveCodeCurrent = (snapshot: GameSnapshot, audio: SaveCodeAudio): string =>
  exportableRewardLog(snapshot).length > 0
    ? frame(9, snapshotToCompactV9(snapshot, audio))
    : encodeSaveCodeV8(snapshot, audio);

/** Store records + audio settings to import for a decoded code of either version. */
export function importOfDecodedSaveCode(decoded: DecodedSaveCode, now: number): SaveCodeImport {
  if (decoded.version !== 1) return decoded.data;
  const { save, boxes } = decoded;
  return {
    records: mapSaveV1ToProgress(save, now, boxes),
    audio: { sound: save.sound, music: save.music },
  };
}

/** Decodes a pasted code (whitespace ignored). Throws SaveCodeError; never returns partial data. */
export function decodeSaveCode(input: string): DecodedSaveCode {
  const code = input.replace(/\s+/g, '');
  if (code.length > MAX_SAVE_CODE_CHARS) throw new SaveCodeError('too-long');
  if (code === '') throw new SaveCodeError('format');
  if (!code.startsWith(PREFIX)) throw new SaveCodeError('prefix');
  const match = CODE_PATTERN.exec(code);
  if (!match) throw new SaveCodeError('format');
  const [, version, payload = '', crc] = match;
  if (!/^[1-9]$/.test(version ?? '')) throw new SaveCodeError('version');
  if (crc32Hex(payload) !== crc) throw new SaveCodeError('checksum');
  let compact: unknown;
  try {
    compact = JSON.parse(fromBase64Url(payload));
  } catch {
    throw new SaveCodeError('payload');
  }
  if (version === '8' || version === '9') {
    const decoded = (version === '8' ? compactV8ToImport : compactV9ToImport)(compact);
    if (!decoded) throw new SaveCodeError('payload');
    return { version: Number(version) as 8 | 9, ...decoded };
  }
  const importers: Record<string, (compact: unknown) => SaveCodeImport | null> = {
    '2': compactV2ToImport,
    '3': compactV3ToImport,
    '4': compactV4ToImport,
    '5': compactV5ToImport,
    '6': compactV6ToImport,
    '7': compactV7ToImport,
  };
  const importer = importers[version as string];
  if (importer) {
    const data = importer(compact);
    if (!data) throw new SaveCodeError('payload');
    return { version: Number(version) as 2 | 3 | 4 | 5 | 6 | 7, data };
  }
  const expanded = compactToSaveV1Json(compact);
  const save = expanded && decodeSaveV1(JSON.stringify(expanded.v1), { cap: false });
  if (!expanded || !save) throw new SaveCodeError('payload');
  const boxes: Record<string, number> = {};
  for (const [id, box] of Object.entries(expanded.boxes)) {
    const [a, b] = id.slice(1).split('_').map(Number) as [number, number];
    if (save.questionStats[id]) boxes[mulKey(a, b)] = box;
  }
  return { version: 1, save, boxes };
}
