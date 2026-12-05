// M3D9 save code: M3D8's fields plus the real-reward log (`rl`). Written only when the
// stored log has entries; an empty log still writes the exact M3D8 code.
import { describe, expect, it } from 'vitest';
import type { GameSnapshot } from './progress-repository';
import type { RewardLogEntry } from './reward-log';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeCurrent,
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
import {
  PRE_REWARD_LOG_AUDIO as audio,
  PRE_REWARD_LOG_BOUGHT_M3D8_CODE,
  PRE_REWARD_LOG_BOUGHT_SNAPSHOT,
  PRE_REWARD_LOG_M3D8_CODE,
  PRE_REWARD_LOG_SNAPSHOT,
} from './save-code-pre-reward-log-m3d8-fixture';
import { snapshotToCompactV8 } from './save-code-v8-payload';

const T = Date.UTC(2026, 11, 1, 9);
const AT = Date.UTC(2026, 11, 5);
const pending: RewardLogEntry = {
  entryId: 'e-1',
  rewardId: 'reward-gift-20k',
  at: T,
  status: 'pending',
};
const given: RewardLogEntry = { ...pending, entryId: 'e-2', status: 'given', givenAt: T + 10 };
const used: RewardLogEntry = { ...given, entryId: 'e-3', status: 'used', usedAt: T + 20 };
const LOG = [used, given, pending];

const withLog = (log: RewardLogEntry[], base: GameSnapshot = PRE_REWARD_LOG_SNAPSHOT) => ({
  ...base,
  rewardLog: log,
  storedRewardLog: log,
});
const toB64 = (ascii: string) =>
  btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const code = (version: number, compact: unknown) => {
  const ascii = JSON.stringify(compact).replace(
    /[\u0080-￿]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
  const payload = toB64(ascii);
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
const v8Compact = snapshotToCompactV8(PRE_REWARD_LOG_SNAPSHOT, audio);

describe('M3D9 save code', () => {
  it('the pinned M3D8 fixtures are what the M3D8 writer produces', () => {
    expect(encodeSaveCodeV8(PRE_REWARD_LOG_SNAPSHOT, audio)).toBe(PRE_REWARD_LOG_M3D8_CODE);
    expect(encodeSaveCodeV8(PRE_REWARD_LOG_BOUGHT_SNAPSHOT, audio)).toBe(
      PRE_REWARD_LOG_BOUGHT_M3D8_CODE,
    );
  });

  it('no stored log and no old-style purchase still writes the exact M3D8 code', () => {
    expect(encodeSaveCodeCurrent(PRE_REWARD_LOG_SNAPSHOT, audio)).toBe(PRE_REWARD_LOG_M3D8_CODE);
    expect(encodeSaveCodeCurrent(withLog([]), audio)).toBe(PRE_REWARD_LOG_M3D8_CODE);
  });

  it('an old-style pending purchase is carried as its legacy entry (M3D9, Q24)', () => {
    const legacy: RewardLogEntry = {
      entryId: 'legacy-20787',
      rewardId: 'reward-gift-20k',
      at: Date.UTC(2026, 10, 30, 9, 0, 0),
      status: 'pending',
    };
    const encoded = encodeSaveCodeCurrent(PRE_REWARD_LOG_BOUGHT_SNAPSHOT, audio);
    expect(encoded).toMatch(/^M3D9-/);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encoded), AT);
    expect(records.rewardLog).toEqual([legacy]);
    expect(records.rewardWeekStart).toBe(20787);
    const advanced = { ...legacy, status: 'given' as const, givenAt: legacy.at + 5 };
    const stored = { ...PRE_REWARD_LOG_BOUGHT_SNAPSHOT, storedRewardLog: [advanced] };
    const again = importOfDecodedSaveCode(decodeSaveCode(encodeSaveCodeCurrent(stored, audio)), AT);
    expect(again.records.rewardLog).toEqual([advanced]);
    const old = importOfDecodedSaveCode(decodeSaveCode(PRE_REWARD_LOG_BOUGHT_M3D8_CODE), AT);
    expect(old.records.rewardWeekStart).toBe(20787);
    expect(old.records.rewardLog).toBeUndefined();
  });

  it('round-trips the log and the owner; the rest imports like M3D8', () => {
    const encoded = encodeSaveCodeCurrent(withLog(LOG), audio);
    expect(encoded).toMatch(/^M3D9-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    const decoded = decodeSaveCode(encoded);
    expect(decoded).toMatchObject({
      version: 9,
      owner: { learner: 'grade3', nickname: 'Minh Vũ' },
    });
    const { records, ...rest } = importOfDecodedSaveCode(decoded, AT);
    expect(records.rewardLog).toEqual(LOG);
    const v8 = importOfDecodedSaveCode(decodeSaveCode(PRE_REWARD_LOG_M3D8_CODE), AT);
    expect({ records: { ...records, rewardLog: undefined }, ...rest }).toEqual({
      ...v8,
      records: { ...v8.records, rewardLog: undefined },
    });
  });

  it('older codes still import exactly', () => {
    for (const old of [PRE_SLOT_M3D7_CODE, PRE_SLOT_M3D8_CODE]) {
      expect(importOfDecodedSaveCode(decodeSaveCode(old), AT)).toEqual(PRE_SLOT_IMPORT);
    }
    expect(decodeSaveCode(PRE_SLOT_M3D8_CODE)).toMatchObject({ owner: PRE_SLOT_M3D8_OWNER });
    const v8 = decodeSaveCode(PRE_REWARD_LOG_M3D8_CODE);
    expect(v8.version).toBe(8);
    expect(importOfDecodedSaveCode(v8, AT).records.rewardLog).toBeUndefined();
  });

  it('rejects a malformed log whole', () => {
    const tuple = (e: RewardLogEntry) =>
      [
        e.entryId,
        e.rewardId,
        e.at,
        { pending: 0, given: 1, used: 2 }[e.status],
        e.givenAt,
        e.usedAt,
      ].filter((v) => v !== undefined);
    const many = Array.from({ length: 53 }, (_, i) => tuple({ ...pending, entryId: `e-${i}` }));
    const bad: unknown[] = [
      undefined,
      [],
      'x',
      many,
      [tuple(pending), tuple(pending)],
      [['e-1', 'reward-gift-20k', T, 3]],
      [['e-1', 'reward-gift-20k', T, 1, T - 1]],
      [['e-1', 'reward-gift-20k', T, 0, T]],
      [['e-1', 'reward-gift-20k', T, 1]],
      [['e-1', 'reward-gift-20k', T, 2, T + 5, T + 1]],
      [['e-1', 'reward-gift-20k', T, 2, T + 5]],
      [['E 1', 'reward-gift-20k', T, 0]],
      [['e-1', '', T, 0]],
      [['e-1', 'reward-gift-20k', 1.5, 0]],
      [['e-1', 'reward-gift-20k', 4102444800001, 0]],
      [['e-1', 'reward-gift-20k', T, 0, 'x']],
      [{ entryId: 'e-1' }],
    ];
    for (const rl of bad) {
      expect(reason(() => decodeSaveCode(code(9, { ...v8Compact, rl })))).toBe('payload');
    }
    expect(
      reason(() => decodeSaveCode(code(9, { ...v8Compact, rl: [tuple(pending)], zz: 1 }))),
    ).toBe('payload');
    const { p: _p, ...noOwner } = v8Compact;
    expect(reason(() => decodeSaveCode(code(9, { ...noOwner, rl: [tuple(pending)] })))).toBe(
      'payload',
    );
    expect(decodeSaveCode(code(9, { ...v8Compact, rl: [tuple(used)] })).version).toBe(9);
  });

  it('a code from a newer version is a version error', () => {
    expect(reason(() => decodeSaveCode(code(10, v8Compact)))).toBe('version');
  });
});
