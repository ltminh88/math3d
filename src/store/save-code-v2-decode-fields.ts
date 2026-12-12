// Field decoders for the M3D2 save-code payload (save-code-v2-payload.ts): the compact
// object shape and id grammars every version shares, plus strict decoding of the `l`
// (levels) and `o`/`e` (cosmetics, both equipped shapes) fields. Anything malformed
// returns null, so nothing in pasted text reaches the store unchecked; the frozen
// formats and limits here never change — a new shape gets a new M3D version.
import { PLACEMENT_BY_ID } from '../shop/cosmetic-anchors';
import { migrateEquippedV1 } from '../shop/equipped-cosmetics';
import type { ProgressRecords } from './profile-replacement';
import { isIntIn, MAX_EPOCH_SEC } from './save-code-v2-facts';
import type { CharacterAnchor, EquippedCosmetics } from './save-schema';

export type Compact = Record<string, unknown>;

/** Same rule as the shop catalog and the server's owned_cosmetics check. */
export const ID_PATTERN = /^[a-z0-9-]{1,40}$/;
/**
 * Well-formed kebab-case id (same grammar as SKILL_ID_PATTERN_SOURCE): M3D5 drops a
 * well-formed unknown skill/level id and rejects a malformed one. M3D2/M3D3/M3D4 decoding
 * never consults it — their strict behaviour is unchanged.
 */
export const WELL_FORMED_ID_PATTERN = /^[a-z][a-z0-9-]{1,38}$/;
const MAX_SCORE = 1_000_000;
const MAX_LEVEL_PROGRESS = 1000;
const MAX_COSMETICS = 64;
const MAX_SLOTS = 8;

export const isPlainObject = (v: unknown): v is Compact =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function decodeLevels(
  raw: unknown,
  knownLevels: ReadonlySet<string>,
  lenient = false,
): ProgressRecords['levels'] | null {
  if (!isPlainObject(raw)) return null;
  const levels: ProgressRecords['levels'] = {};
  for (const [id, t] of Object.entries(raw)) {
    const known = knownLevels.has(id);
    if (!known && !lenient) return null;
    if (!known && !WELL_FORMED_ID_PATTERN.test(id)) return null;
    if (!Array.isArray(t) || t.length !== 5) return null;
    const [stars, bestScore, doneSec, progress, acceptedSec] = t as unknown[];
    if (
      !isIntIn(stars, 0, 3) ||
      !isIntIn(bestScore, 0, MAX_SCORE) ||
      !isIntIn(doneSec, 0, MAX_EPOCH_SEC) ||
      !isIntIn(progress, 0, MAX_LEVEL_PROGRESS) ||
      !isIntIn(acceptedSec, 0, MAX_EPOCH_SEC)
    )
      return null;
    if (!known) continue; // well-formed future level: dropped, not rejected
    const completedAt = doneSec * 1000;
    // M3D2/M3D3 carry no stage stars: stage 1 inherits the level's stars (phase 01
    // migration), so an imported finished level still shows stage 1 complete.
    levels[id] = {
      stars,
      bestScore,
      completedAt,
      progress,
      acceptedAt: acceptedSec * 1000,
      stageStars: stars > 0 ? [stars] : [],
    };
  }
  return levels;
}

export function decodeCosmetics(
  owned: unknown,
  equipped: unknown,
): ProgressRecords['cosmetics'] | null {
  const o = owned ?? [];
  const e = equipped ?? {};
  if (!Array.isArray(o) || o.length > MAX_COSMETICS) return null;
  if (!o.every((id) => typeof id === 'string' && ID_PATTERN.test(id))) return null;
  if (new Set(o).size !== o.length || !isPlainObject(e)) return null;
  // New shape (M3D6): {vlm, avatar, decor} — every version's decoder accepts it, so a
  // code round-trips whatever the snapshot wears.
  if ('vlm' in e || 'avatar' in e || 'decor' in e) {
    const decoded = decodeEquippedV6(e);
    if (!decoded) return null;
    return { owned: [...(o as string[])], equipped: decoded };
  }
  // Old shape (M3D2–M3D5): {slot: id} — maps to the multi-equip model on import
  // (phase 23): the same items stay worn, the 'none' sentinel and unknown ids drop.
  const slots = Object.entries(e);
  if (slots.length > MAX_SLOTS) return null;
  if (!slots.every(([k, v]) => ID_PATTERN.test(k) && typeof v === 'string' && ID_PATTERN.test(v)))
    return null;
  return { owned: [...(o as string[])], equipped: migrateEquippedV1(e as Record<string, string>) };
}

/**
 * The M3D6 `e` field ({vlm, avatar, decor}) -> the multi-equip model, or null for
 * anything malformed. A well-formed unknown id, or a known item in the wrong spot,
 * is dropped (M3D5 leniency), never a reason to reject the whole code.
 */
export function decodeEquippedV6(raw: unknown): EquippedCosmetics | null {
  if (!isPlainObject(raw)) return null;
  if (!Object.keys(raw).every((k) => k === 'vlm' || k === 'avatar' || k === 'decor')) return null;
  const vlm: Partial<Record<CharacterAnchor, string>> = {};
  const avatar: Partial<Record<CharacterAnchor, string>> = {};
  const decor: string[] = [];
  for (const owner of ['vlm', 'avatar'] as const) {
    const spots = raw[owner];
    if (spots === undefined) continue;
    if (!isPlainObject(spots)) return null;
    for (const [anchor, id] of Object.entries(spots)) {
      if (anchor !== 'head' && anchor !== 'neck' && anchor !== 'back') return null;
      if (typeof id !== 'string' || !ID_PATTERN.test(id)) return null;
      const placement = PLACEMENT_BY_ID[id];
      if (!placement || placement.owner !== owner || placement.anchor !== anchor) continue;
      (owner === 'vlm' ? vlm : avatar)[anchor] = id;
    }
  }
  const rawDecor = raw.decor;
  if (rawDecor !== undefined) {
    if (!Array.isArray(rawDecor) || rawDecor.length > MAX_COSMETICS) return null;
    if (!rawDecor.every((id) => typeof id === 'string' && ID_PATTERN.test(id))) return null;
    if (new Set(rawDecor).size !== rawDecor.length) return null;
    for (const id of rawDecor as string[]) {
      if (PLACEMENT_BY_ID[id]?.owner !== 'decor') continue;
      decor.push(id);
    }
  }
  return { vlm, avatar, decor };
}
