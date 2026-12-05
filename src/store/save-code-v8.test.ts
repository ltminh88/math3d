// M3D8 save code (two-child-profiles phase 1): M3D7's fields plus `p`, the child the code
// belongs to ([learner, nickname]). Old codes carry no owner and still import.
import { describe, expect, it } from 'vitest';
import { newFactStat } from '../learning/leitner-box';
import type { GameSnapshot } from './progress-repository';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeV7,
  encodeSaveCodeV8,
  importOfDecodedSaveCode,
  SAVE_CODE_VERSION,
  SaveCodeError,
} from './save-code-codec';
import { SHIPPED_M3D2_CODE, SHIPPED_M3D2_IMPORT } from './save-code-shipped-m3d2-fixture';
import { SHIPPED_M3D3_CODE, SHIPPED_M3D3_IMPORT } from './save-code-shipped-m3d3-fixture';
import { SHIPPED_M3D4_CODE, SHIPPED_M3D4_IMPORT } from './save-code-shipped-m3d4-fixture';
import { SHIPPED_M3D6_CODE, SHIPPED_M3D6_IMPORT } from './save-code-shipped-m3d6-fixture';
import { snapshotToCompactV7 } from './save-code-v7-payload';
import { newProfile, type Profile } from './save-schema';

const AT = Date.UTC(2026, 11, 3, 8, 30, 15);
const audio = { sound: true, music: false };

function snapshot(profile: Profile): GameSnapshot {
  return {
    profile,
    factStats: {
      'mul:3x7': {
        ...newFactStat(),
        attempts: 9,
        correct: 7,
        totalMs: 41000,
        box: 3,
        lastSeenAt: AT,
      },
    },
    levelProgress: {},
    wallet: { xp: 10, coins: 5, eCoins: 2 },
    ownedCosmetics: [],
    sessionCount: 3,
    gameMeta: { table: 0, combo: 0, started: true },
    daily: { lastDailyDay: 20345, dailyStreak: 7 },
  };
}
const linh: Profile = {
  ...newProfile('p2', 'child'),
  nickname: 'Em Thử',
  learner: 'grade1',
  avatarId: 'girl',
};

const toB64 = (ascii: string) =>
  btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const code = (version: number, compact: unknown) => {
  const payload = toB64(JSON.stringify(compact));
  return `M3D${version}-${payload}-${crc32Hex(payload)}`;
};
const reason = (fn: () => unknown): string => {
  try {
    fn();
  } catch (err) {
    if (err instanceof SaveCodeError) return err.reason;
    throw err;
  }
  return 'no error';
};

describe('M3D8 save code', () => {
  it('is the version export writes, and carries the learner and nickname', () => {
    expect(SAVE_CODE_VERSION).toBe(8);
    const encoded = encodeSaveCodeV8(snapshot(linh), audio);
    expect(encoded).toMatch(/^M3D8-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    const decoded = decodeSaveCode(encoded);
    expect(decoded).toMatchObject({
      version: 8,
      owner: { learner: 'grade1', nickname: 'Em Thử' },
    });
  });

  it('round-trips a Vietnamese nickname and the same progress as M3D7', () => {
    const minh: Profile = {
      ...newProfile('p1', 'child'),
      nickname: 'Anh Vũ Thử',
      learner: 'grade3',
    };
    const v8 = decodeSaveCode(encodeSaveCodeV8(snapshot(minh), audio));
    const v7 = decodeSaveCode(encodeSaveCodeV7(snapshot(minh), audio));
    expect(v8).toMatchObject({ owner: { learner: 'grade3', nickname: 'Anh Vũ Thử' } });
    expect(importOfDecodedSaveCode(v8, AT)).toEqual(importOfDecodedSaveCode(v7, AT));
  });

  it('a profile stored before the learner field exports as grade3', () => {
    const old = decodeSaveCode(encodeSaveCodeV8(snapshot(newProfile('p0')), audio));
    expect(old).toMatchObject({ owner: { learner: 'grade3', nickname: '' } });
  });

  it('old shipped codes still import exactly, with no owner', () => {
    const cases: Array<[string, unknown]> = [
      [SHIPPED_M3D2_CODE, SHIPPED_M3D2_IMPORT],
      [SHIPPED_M3D3_CODE, SHIPPED_M3D3_IMPORT],
      [SHIPPED_M3D4_CODE, SHIPPED_M3D4_IMPORT],
      [SHIPPED_M3D6_CODE, SHIPPED_M3D6_IMPORT],
    ];
    for (const [shipped, expected] of cases) {
      const decoded = decodeSaveCode(shipped);
      expect(importOfDecodedSaveCode(decoded, AT)).toEqual(expected);
      expect('owner' in decoded).toBe(false);
    }
  });

  it('rejects a malformed owner field whole', () => {
    const base = snapshotToCompactV7(snapshot(linh), audio);
    for (const p of [
      ['grade2', 'X'],
      ['grade1'],
      ['grade1', 7],
      ['grade1', 'x'.repeat(41)],
      'Linh',
    ]) {
      expect(reason(() => decodeSaveCode(code(8, { ...base, p })))).toBe('payload');
    }
    expect(reason(() => decodeSaveCode(code(10, base)))).toBe('version');
  });
});
