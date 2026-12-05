// M3D7 save code (expansion Phase 0): the same fields as M3D6, but the
// stage-star cap moves from 8 to 64 so the two English books can grow to
// 49/52 stages. Old codes M3D1–M3D6 still import; a 65-entry stage-star
// array is rejected whole; v6 keeps its cap of 8 (frozen).
import { describe, expect, it } from 'vitest';
import type { FactStat } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import type { GameSnapshot } from './progress-repository';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeV7,
  importOfDecodedSaveCode,
  SAVE_CODE_VERSION,
  SaveCodeError,
} from './save-code-codec';
import { SHIPPED_M3D2_CODE, SHIPPED_M3D2_IMPORT } from './save-code-shipped-m3d2-fixture';
import { SHIPPED_M3D3_CODE, SHIPPED_M3D3_IMPORT } from './save-code-shipped-m3d3-fixture';
import { SHIPPED_M3D4_CODE, SHIPPED_M3D4_IMPORT } from './save-code-shipped-m3d4-fixture';
import { SHIPPED_M3D6_CODE, SHIPPED_M3D6_IMPORT } from './save-code-shipped-m3d6-fixture';
import { snapshotToCompactV7 } from './save-code-v7-payload';
import { newProfile } from './save-schema';

const AT = Date.UTC(2026, 9, 31, 8, 30, 15);
const audio = { sound: true, music: false };
const stat = (over: Partial<FactStat>): FactStat => ({ ...newFactStat(), lastSeenAt: AT, ...over });

function snapshot(): GameSnapshot {
  const profile = newProfile('p1');
  profile.settings.equipped = {
    vlm: { head: 'vlm-star-band', neck: 'vlm-red-scarf', back: 'vlm-starry-cape' },
    avatar: { head: 'avatar-blue-cap' },
    decor: ['decor-flower-pots', 'decor-fountain'],
  };
  return {
    profile,
    factStats: { 'mul:3x7': stat({ attempts: 9, correct: 7, totalMs: 41000, box: 3 }) },
    levelProgress: {},
    wallet: { xp: 10, coins: 5, eCoins: 0 },
    ownedCosmetics: [
      'vlm-star-band',
      'vlm-red-scarf',
      'vlm-starry-cape',
      'avatar-blue-cap',
      'decor-flower-pots',
      'decor-fountain',
    ],
    sessionCount: 3,
    gameMeta: { table: 0, combo: 0, started: true },
    daily: { lastDailyDay: 20345, dailyStreak: 7 },
  };
}

const reason = (fn: () => unknown): string => {
  try {
    fn();
  } catch (err) {
    if (err instanceof SaveCodeError) return err.reason;
    throw err;
  }
  return 'no error';
};
const b64url = (text: string): string =>
  btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const code = (version: number, payload: unknown): string => {
  const p = b64url(JSON.stringify(payload));
  return `M3D${version}-${p}-${crc32Hex(p)}`;
};

describe('M3D7 save code', () => {
  it('is still encoded for tests (export moved on to M3D8)', () => {
    expect(SAVE_CODE_VERSION).toBe(8);
    expect(encodeSaveCodeV7(snapshot(), audio)).toMatch(/^M3D7-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
  });

  it('a version 10 code is rejected', () => {
    expect(reason(() => decodeSaveCode(code(10, {})))).toBe('version');
  });

  it('old shipped codes M3D2–M3D4 and M3D6 still import to exactly what they shipped', () => {
    expect(importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D2_CODE), AT)).toEqual(
      SHIPPED_M3D2_IMPORT,
    );
    expect(importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D3_CODE), AT)).toEqual(
      SHIPPED_M3D3_IMPORT,
    );
    expect(importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D4_CODE), AT)).toEqual(
      SHIPPED_M3D4_IMPORT,
    );
    expect(importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D6_CODE), AT)).toEqual(
      SHIPPED_M3D6_IMPORT,
    );
  });

  it('an M3D5 code imports with the same items worn (old e maps to the new model)', () => {
    const payload = {
      o: ['vlm-red-scarf', 'avatar-gold-crown', 'decor-fountain'],
      e: {
        'vlm-outfit': 'vlm-red-scarf',
        'avatar-outfit': 'avatar-gold-crown',
        'village-decor': 'decor-fountain',
      },
    };
    const { records } = importOfDecodedSaveCode(decodeSaveCode(code(5, payload)), AT);
    expect(records.cosmetics?.equipped).toEqual({
      vlm: { neck: 'vlm-red-scarf' },
      avatar: { head: 'avatar-gold-crown' },
      decor: ['decor-fountain'],
    });
  });

  it('round-trips 49 CEC + 52 Look stage stars', () => {
    const snap = snapshot();
    const islandStars = Array.from({ length: 49 }, (_, i) => (i === 0 ? 1 : i % 4));
    const lookStars = Array.from({ length: 52 }, (_, i) => (i === 0 ? 1 : (i + 1) % 4));
    // The encoder trims trailing zero stars (sparse encoding), so the last
    // entry must be non-zero for the length itself to survive the round-trip.
    islandStars[48] = 2;
    lookStars[51] = 3;
    snap.levelProgress = {
      island: {
        profileId: 'p1',
        levelId: 'island',
        stars: 1,
        bestScore: 0,
        completedAt: AT,
        progress: 0,
        acceptedAt: AT,
        stageStars: islandStars,
      },
      look: {
        profileId: 'p1',
        levelId: 'look',
        stars: 1,
        bestScore: 0,
        completedAt: AT,
        progress: 0,
        acceptedAt: AT,
        stageStars: lookStars,
      },
    };
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encodeSaveCodeV7(snap, audio)), AT);
    expect(records.levels.island?.stageStars).toEqual(islandStars);
    expect(records.levels.look?.stageStars).toEqual(lookStars);
  });

  it('rejects a 65-entry stage-star array whole', () => {
    const payload = {
      l: { island: [1, 0, AT, 0, AT] },
      t: { island: Array.from({ length: 65 }, () => 1) },
    };
    expect(reason(() => decodeSaveCode(code(7, payload)))).toBe('payload');
  });

  it('v6 still caps at 8 while v7 accepts 9 (the cap moved, not the format)', () => {
    const payload = (n: number) => ({
      l: { island: [1, 0, AT, 0, AT] },
      t: { island: Array.from({ length: n }, () => 1) },
    });
    expect(reason(() => decodeSaveCode(code(6, payload(9))))).toBe('payload');
    const { records } = importOfDecodedSaveCode(decodeSaveCode(code(7, payload(9))), AT);
    expect(records.levels.island?.stageStars).toHaveLength(9);
  });

  it('round-trips English coins through the optional ec field (S7)', () => {
    const snap = snapshot();
    snap.wallet.eCoins = 250;
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encodeSaveCodeV7(snap, audio)), AT);
    expect(records.wallet).toEqual({ xp: 10, coins: 5, eCoins: 250 });
  });

  it('omits ec when English coins are 0, and an old code imports with no E', () => {
    expect(snapshotToCompactV7(snapshot(), audio)).not.toHaveProperty('ec');
    const { records } = importOfDecodedSaveCode(
      decodeSaveCode(encodeSaveCodeV7(snapshot(), audio)),
      AT,
    );
    expect(records.wallet.eCoins).toBe(0);
    // The frozen v6 reader never writes the field; the apply path treats its absence as 0.
    const old = importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D6_CODE), AT);
    expect(old.records.wallet.eCoins).toBeUndefined();
  });

  it('rejects an out-of-range ec field whole', () => {
    expect(reason(() => decodeSaveCode(code(7, { ec: 10_000_001 })))).toBe('payload');
    expect(reason(() => decodeSaveCode(code(7, { ec: -1 })))).toBe('payload');
    expect(reason(() => decodeSaveCode(code(7, { ec: 1.5 })))).toBe('payload');
  });

  it('round-trips the reward week through the optional rw field (S3)', () => {
    const snap = snapshot();
    snap.rewardWeekStart = 20423;
    expect(snapshotToCompactV7(snap, audio)).toHaveProperty('rw', 20423);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encodeSaveCodeV7(snap, audio)), AT);
    expect(records.rewardWeekStart).toBe(20423);
  });

  it('omits rw when no reward was bought, and an old code imports with no week', () => {
    expect(snapshotToCompactV7(snapshot(), audio)).not.toHaveProperty('rw');
    const { records } = importOfDecodedSaveCode(
      decodeSaveCode(encodeSaveCodeV7(snapshot(), audio)),
      AT,
    );
    expect(records.rewardWeekStart).toBeUndefined();
    const old = importOfDecodedSaveCode(decodeSaveCode(SHIPPED_M3D6_CODE), AT);
    expect(old.records.rewardWeekStart).toBeUndefined();
  });

  it('rejects an out-of-range rw field whole', () => {
    expect(reason(() => decodeSaveCode(code(7, { rw: 100_001 })))).toBe('payload');
    expect(reason(() => decodeSaveCode(code(7, { rw: -1 })))).toBe('payload');
    expect(reason(() => decodeSaveCode(code(7, { rw: 1.5 })))).toBe('payload');
  });
});
