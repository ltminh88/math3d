// M3D2 save-code payload: the whole store snapshot a child's progress consists of, as compact
// JSON with short keys and defaults omitted:
//   x xp · c coins · a avatar id · g [table, combo, started] · s [sound, music]
//   n committed sessions · l {levelId: [stars, bestScore, completedSec, progress, acceptedSec]}
//   o owned cosmetic ids · e equipped (M3D6 shape {vlm, avatar, decor}; M3D2–M3D5 codes carry
//   the old {slot: id} map, which decodes to the same model — phase 23) · f fact tuples
//   (save-code-v2-facts.ts)
// Decoding is strict (unknown key, wrong type or out-of-range value -> null): a code is pasted
// text, so nothing in it reaches the store unchecked. M3D3 (save-code-v3-payload.ts) reuses the
// same fields with its own level set and adds skills; M3D2 itself never changes.
import { isSkillKey } from '../learning/fact-key';
import { BRIDGE_LEVEL_ID } from './legacy-save-import';
import type { ProgressRecords } from './profile-replacement';
import type { GameSnapshot } from './progress-repository';
import {
  type Compact,
  decodeCosmetics,
  decodeLevels,
  ID_PATTERN,
  isPlainObject,
} from './save-code-v2-decode-fields';
import { factToTuple, isIntIn, toEpochSec, tuplesToFacts } from './save-code-v2-facts';
import { DEFAULT_GAME_META, isEquippedEmpty } from './save-schema';

export type { Compact } from './save-code-v2-decode-fields';
export {
  decodeEquippedV6,
  isPlainObject,
  WELL_FORMED_ID_PATTERN,
} from './save-code-v2-decode-fields';

export interface SaveCodeAudio {
  sound: boolean;
  music: boolean;
}

/** What a decoded code imports: store records plus the audio settings it carried. */
export interface SaveCodeImport {
  records: ProgressRecords;
  audio: SaveCodeAudio;
}

/** Frozen: the five levels shipped with M3D2 (bridge + field, forest, city, tower gates). */
const M3D2_LEVELS: ReadonlySet<string> = new Set([
  BRIDGE_LEVEL_ID,
  'field',
  'forest',
  'city',
  'tower',
]);
const MAX_WALLET = 10_000_000;
const MAX_COMBO = 1_000_000;
const MAX_TABLE = 10;
const MAX_SESSIONS = 10_000_000;
export const M3D2_KEYS: readonly string[] = ['x', 'c', 'a', 'g', 's', 'n', 'l', 'o', 'e', 'f'];

const bit = (b: boolean): number => (b ? 1 : 0);

/** M3D2 fields of a snapshot for a level set (skills are never in `f`: M3D3 carries them in `k`). */
export function snapshotToCompactFields(
  snapshot: GameSnapshot,
  audio: SaveCodeAudio,
  knownLevels: ReadonlySet<string>,
): Compact {
  const out: Compact = {};
  const { wallet, gameMeta: m, profile } = snapshot;
  if (wallet.xp) out.x = wallet.xp;
  if (wallet.coins) out.c = wallet.coins;
  if (profile.avatarId !== 'default') out.a = profile.avatarId;
  if (m.table || m.combo || m.started) out.g = [m.table, m.combo, bit(m.started)];
  out.s = [bit(audio.sound), bit(audio.music)];
  if (snapshot.sessionCount) out.n = snapshot.sessionCount;
  const levels = Object.values(snapshot.levelProgress).filter((l) => knownLevels.has(l.levelId));
  if (levels.length)
    out.l = Object.fromEntries(
      levels.map((l) => [
        l.levelId,
        [l.stars, l.bestScore, toEpochSec(l.completedAt), l.progress, toEpochSec(l.acceptedAt)],
      ]),
    );
  if (snapshot.ownedCosmetics.length) out.o = [...snapshot.ownedCosmetics];
  const equipped = profile.settings.equipped;
  if (!isEquippedEmpty(equipped)) out.e = { ...equipped };
  const facts = Object.entries(snapshot.factStats).filter(
    ([key, s]) => s.attempts > 0 && !isSkillKey(key),
  );
  if (facts.length) out.f = facts.map(([key, stat]) => factToTuple(key, stat));
  return out;
}

export const snapshotToCompactV2 = (snapshot: GameSnapshot, audio: SaveCodeAudio): Compact =>
  snapshotToCompactFields(snapshot, audio, M3D2_LEVELS);

const isFlag = (v: unknown): v is 0 | 1 => v === 0 || v === 1;

/**
 * Compact payload -> import for a level set and allowed keys, or null for anything malformed.
 * `lenient` (M3D5 only) drops well-formed unknown level ids instead of rejecting the code;
 * M3D2/M3D3/M3D4 call without it and stay strict.
 */
export function compactFieldsToImport(
  raw: unknown,
  knownLevels: ReadonlySet<string>,
  allowedKeys: readonly string[],
  lenient = false,
): SaveCodeImport | null {
  if (!isPlainObject(raw) || !Object.keys(raw).every((k) => allowedKeys.includes(k))) return null;
  const { x = 0, c = 0, a = 'default', g, s = [1, 0], n = 0 } = raw;
  if (!isIntIn(x, 0, MAX_WALLET) || !isIntIn(c, 0, MAX_WALLET) || !isIntIn(n, 0, MAX_SESSIONS))
    return null;
  if (typeof a !== 'string' || !ID_PATTERN.test(a)) return null;
  const meta = g ?? [DEFAULT_GAME_META.table, DEFAULT_GAME_META.combo, 0];
  if (!Array.isArray(meta) || meta.length !== 3) return null;
  const [table, combo, started] = meta as unknown[];
  if (!isIntIn(table, 0, MAX_TABLE) || !isIntIn(combo, 0, MAX_COMBO) || !isFlag(started))
    return null;
  if (!Array.isArray(s) || s.length !== 2 || !s.every(isFlag)) return null;
  const levels = decodeLevels(raw.l ?? {}, knownLevels, lenient);
  const cosmetics = decodeCosmetics(raw.o, raw.e);
  const facts = tuplesToFacts(raw.f ?? []);
  if (!levels || !cosmetics || !facts) return null;
  return {
    records: {
      avatarId: a,
      wallet: { xp: x, coins: c },
      levels,
      facts,
      gameMeta: { table, combo, started: started === 1 },
      cosmetics,
      sessionCount: n,
    },
    audio: { sound: s[0] === 1, music: s[1] === 1 },
  };
}

export const compactV2ToImport = (raw: unknown): SaveCodeImport | null =>
  compactFieldsToImport(raw, M3D2_LEVELS, M3D2_KEYS);
