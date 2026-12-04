// M3D8 reserves a slot for the `look-wb` level: its own level set is M3D3's plus that id.
// M3D1–M3D7 keep the old set, so an older code still drops the level and imports the rest.
import { describe, expect, it } from 'vitest';
import { newFactStat } from '../learning/leitner-box';
import type { GameSnapshot } from './progress-repository';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeV7,
  encodeSaveCodeV8,
  importOfDecodedSaveCode,
  SaveCodeError,
} from './save-code-codec';
import {
  PRE_SLOT_IMPORT,
  PRE_SLOT_M3D7_CODE,
  PRE_SLOT_M3D8_CODE,
  PRE_SLOT_M3D8_OWNER,
} from './save-code-pre-look-wb-slot-m3d7-m3d8-fixture';
import { M3D3_LEVELS } from './save-code-v3-payload';
import { M3D8_LEVELS } from './save-code-v8-payload';
import { type LevelProgress, newProfile } from './save-schema';

const AT = Date.UTC(2026, 11, 3, 8, 30, 15);
const AT_SEC = AT / 1000;
const audio = { sound: true, music: false };
const level = (levelId: string, stars: number, stageStars: number[]): LevelProgress => ({
  profileId: 'p1',
  levelId,
  stars,
  bestScore: 200,
  completedAt: AT,
  progress: 2,
  acceptedAt: AT,
  stageStars,
});
const stat = (attempts: number, correct: number, totalMs: number, box: number) => ({
  ...newFactStat(),
  attempts,
  correct,
  totalMs,
  box,
  lastSeenAt: AT,
});

/** The snapshot the frozen pre-slot codes were written from. */
function preSlotSnapshot(): GameSnapshot {
  const profile = { ...newProfile('p1', 'child'), nickname: 'Anh Vũ Thử', learner: 'grade3' };
  profile.settings.equipped = {
    vlm: { neck: 'vlm-red-scarf' },
    avatar: { head: 'avatar-blue-cap' },
    decor: ['decor-fountain'],
  };
  return {
    profile: profile as GameSnapshot['profile'],
    factStats: { 'mul:3x7': stat(9, 7, 41000, 3), 'sk:div-rem-ceil': stat(4, 3, 52000, 4) },
    levelProgress: {
      bridge: level('bridge', 2, [2]),
      market: level('market', 3, [3, 2, 1]),
      island: level('island', 1, [1, 0, 3, 2]),
      look: level('look', 2, [2, 3, 0, 0, 1]),
    },
    wallet: { xp: 120, coins: 45, eCoins: 6 },
    ownedCosmetics: ['vlm-red-scarf', 'avatar-blue-cap', 'decor-fountain'],
    sessionCount: 12,
    gameMeta: { table: 4, combo: 3, started: true },
    daily: { lastDailyDay: 20425, dailyStreak: 5 },
    rewardWeekStart: 20420,
  };
}

const WORKBOOK_STARS = Array.from({ length: 21 }, (_, i) => (i % 3) + 1);
function workbookSnapshot(): GameSnapshot {
  const snap = preSlotSnapshot();
  snap.levelProgress['look-wb'] = level('look-wb', 1, WORKBOOK_STARS);
  return snap;
}

const code = (version: number, compact: unknown): string => {
  const payload = btoa(JSON.stringify(compact))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `M3D${version}-${payload}-${crc32Hex(payload)}`;
};
const importOf = (text: string) => importOfDecodedSaveCode(decodeSaveCode(text), AT);
const WORKBOOK_TUPLE = [1, 200, AT_SEC, 2, AT_SEC];

describe('M3D8 look-wb level slot', () => {
  it('M3D3_LEVELS is frozen at its 13 ids and M3D8 adds only look-wb', () => {
    const shipped = [
      'bridge',
      'field',
      'forest',
      'city',
      'tower',
      'garden',
      'valley',
      'workshop',
      'cave',
      'market',
      'numberfort',
      'island',
      'look',
    ];
    expect(M3D3_LEVELS).toEqual(shipped);
    expect(M3D8_LEVELS).toEqual([...shipped, 'look-wb']);
  });

  it('round-trips a look-wb level with 21 stage stars through M3D8', () => {
    const { records } = importOf(encodeSaveCodeV8(workbookSnapshot(), audio));
    expect(records.levels['look-wb']).toEqual({
      stars: 1,
      bestScore: 200,
      completedAt: AT,
      progress: 2,
      acceptedAt: AT,
      stageStars: WORKBOOK_STARS,
    });
    expect(records).toEqual({
      ...PRE_SLOT_IMPORT.records,
      levels: { ...PRE_SLOT_IMPORT.records.levels, 'look-wb': records.levels['look-wb'] },
    });
  });

  it('an M3D7 code with a look-wb entry drops that level and imports the rest', () => {
    expect(importOf(encodeSaveCodeV7(workbookSnapshot(), audio))).toEqual(PRE_SLOT_IMPORT);
    const handWritten = code(7, {
      l: { look: [2, 200, AT_SEC, 2, AT_SEC], 'look-wb': WORKBOOK_TUPLE },
      t: { 'look-wb': WORKBOOK_STARS },
    });
    const { records } = importOf(handWritten);
    expect(Object.keys(records.levels)).toEqual(['look']);
  });

  it('codes written before the slot existed decode to exactly the same import', () => {
    expect(importOf(PRE_SLOT_M3D7_CODE)).toEqual(PRE_SLOT_IMPORT);
    expect(decodeSaveCode(PRE_SLOT_M3D8_CODE)).toEqual({
      version: 8,
      data: PRE_SLOT_IMPORT,
      owner: PRE_SLOT_M3D8_OWNER,
    });
  });

  it('a snapshot without look-wb still encodes to the same bytes', () => {
    expect(encodeSaveCodeV7(preSlotSnapshot(), audio)).toBe(PRE_SLOT_M3D7_CODE);
    expect(encodeSaveCodeV8(preSlotSnapshot(), audio)).toBe(PRE_SLOT_M3D8_CODE);
  });

  it('M3D8 stays lenient for other future levels and strict about stage-star length', () => {
    const p = ['grade3', 'A'];
    const future = code(8, { l: { 'look-wb': WORKBOOK_TUPLE, 'look-wb2': WORKBOOK_TUPLE }, p });
    expect(Object.keys(importOf(future).records.levels)).toEqual(['look-wb']);
    const tooLong = code(8, {
      l: { 'look-wb': WORKBOOK_TUPLE },
      t: { 'look-wb': Array.from({ length: 65 }, () => 1) },
      p,
    });
    expect(() => decodeSaveCode(tooLong)).toThrow(SaveCodeError);
  });
});
