// M3D7 payload (written by export since expansion Phase 0): byte-identical
// to M3D6 except the stage-star cap moves from 8 to 64 — the two English
// books grow to 49/52 stages — plus the optional English-coins field (S7).
// The v4–v6 payload files are frozen, so this file mirrors
// `compactV5ToImport` with only the cap changed; the encode path reuses v6,
// whose writer already carries whatever `stageStars` the snapshot holds.
import type { GameSnapshot } from './progress-repository';
import { isIntIn } from './save-code-v2-facts';
import {
  type Compact,
  compactFieldsToImport,
  isPlainObject,
  type SaveCodeAudio,
  type SaveCodeImport,
  WELL_FORMED_ID_PATTERN,
} from './save-code-v2-payload';
import { M3D3_LEVELS } from './save-code-v3-payload';
import { M3D5_KEYS, snapshotToCompactV5 } from './save-code-v5-payload';
import { tuplesToSkillStatsLenient } from './save-code-v5-skills-lenient';
import type { DailyProgress } from './save-schema';
import { MAX_STAGES } from './stage-limits';

const LEVEL_SET: ReadonlySet<string> = new Set(M3D3_LEVELS);
const MAX_DAILY_DAY = 100_000;
const MAX_DAILY_STREAK = 10_000;

type LevelRecords = SaveCodeImport['records']['levels'];

/** M3D7 writes the same fields as M3D6; only the stage-star cap moved, plus the optional
 * English-coins field (S7) and the optional reward-week field (S3). */
export function snapshotToCompactV7(snapshot: GameSnapshot, audio: SaveCodeAudio): Compact {
  const out = snapshotToCompactV5(snapshot, audio);
  // Omitted when 0, so codes with no E stay byte-identical to M3D6.
  if (snapshot.wallet.eCoins) out.ec = snapshot.wallet.eCoins;
  // Omitted when never bought, so codes with no reward stay byte-identical.
  if (snapshot.rewardWeekStart !== undefined) out.rw = snapshot.rewardWeekStart;
  return out;
}

function decodeStageStarsV7(raw: unknown, levels: LevelRecords): boolean {
  if (raw === undefined) return true;
  if (!isPlainObject(raw)) return false;
  for (const [id, stars] of Object.entries(raw)) {
    if (
      !Array.isArray(stars) ||
      stars.length < 1 ||
      stars.length > MAX_STAGES ||
      !stars.every((s) => isIntIn(s, 0, 3))
    )
      return false;
    const level = levels[id];
    if (!level) {
      if (!WELL_FORMED_ID_PATTERN.test(id)) return false;
      continue; // well-formed future level: its stage stars are dropped with it
    }
    // `t[0]` is redundant with the level's stars (the authoritative value): a drifted
    // code repairs stage 1 to `stars` on import instead of being rejected.
    level.stageStars = [level.stars, ...(stars as number[]).slice(1)];
  }
  return true;
}

function decodeDaily(raw: unknown): DailyProgress | undefined | null {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw) || raw.length !== 2) return null;
  const [lastDailyDay, dailyStreak] = raw as unknown[];
  if (!isIntIn(lastDailyDay, 0, MAX_DAILY_DAY) || !isIntIn(dailyStreak, 0, MAX_DAILY_STREAK))
    return null;
  return { lastDailyDay, dailyStreak };
}

/** English coins share the wallet cap (S7: E is capped like T). */
const MAX_ECOINS = 10_000_000;
/** Reward weeks are day numbers (S3); 100 000 covers the same range as the daily day. */
const MAX_REWARD_WEEK = 100_000;

/** Compact payload -> import, or null for anything malformed (same rules as M3D5/6). */
export const compactV7ToImport = (raw: unknown): SaveCodeImport | null =>
  compactV7FieldsToImport(raw, LEVEL_SET);

/** The M3D7 decoder for a given level set: a well-formed level outside it is dropped. */
export function compactV7FieldsToImport(
  raw: unknown,
  knownLevels: ReadonlySet<string>,
): SaveCodeImport | null {
  if (!isPlainObject(raw)) return null;
  const { k = [], t, d, ec, rw, ...fields } = raw;
  const skills = tuplesToSkillStatsLenient(k);
  const data = compactFieldsToImport(fields, knownLevels, M3D5_KEYS, true);
  if (!skills || !data) return null;
  if (!decodeStageStarsV7(t, data.records.levels)) return null;
  const daily = decodeDaily(d);
  if (daily === null) return null;
  // S7: the optional English-coins field; absent means 0, out of range rejects the code.
  if (ec !== undefined && !isIntIn(ec, 0, MAX_ECOINS)) return null;
  // S3: the optional reward-week field; absent means never bought, out of range rejects.
  if (rw !== undefined && !isIntIn(rw, 0, MAX_REWARD_WEEK)) return null;
  return {
    ...data,
    records: {
      ...data.records,
      // Always present in a v7 import, so a round-trip is identical progress.
      wallet: { ...data.records.wallet, eCoins: ec ?? 0 },
      facts: { ...data.records.facts, ...skills },
      ...(daily ? { daily } : {}),
      ...(rw !== undefined ? { rewardWeekStart: rw } : {}),
    },
  };
}
