// M3D10 save code: M3D9's fields plus the look-ex level slot. Written only when
// look-ex has stars; without them export still writes the exact M3D8/M3D9 code,
// so an older app meets this version only when there is look-ex progress to carry.
import { describe, expect, it } from 'vitest';
import type { GameSnapshot } from './progress-repository';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeCurrent,
  importOfDecodedSaveCode,
  SaveCodeError,
} from './save-code-codec';
import {
  PRE_LOOK_EX_LOG,
  PRE_LOOK_EX_M3D9_CODE,
  PRE_LOOK_EX_SNAPSHOT,
} from './save-code-pre-look-ex-m3d9-fixture';
import {
  PRE_SLOT_IMPORT,
  PRE_SLOT_M3D7_CODE,
  PRE_SLOT_M3D8_CODE,
} from './save-code-pre-look-wb-slot-m3d7-m3d8-fixture';
import {
  PRE_REWARD_LOG_AUDIO as audio,
  PRE_REWARD_LOG_M3D8_CODE,
  PRE_REWARD_LOG_SNAPSHOT,
} from './save-code-pre-reward-log-m3d8-fixture';
import { M3D8_LEVELS } from './save-code-v8-payload';
import { M3D10_LEVELS } from './save-code-v10-payload';

const AT = Date.UTC(2026, 11, 5);
const STAGE_STARS = Array.from({ length: 57 }, (_, i) => (i % 3) + 1);

const withLookEx = (base: GameSnapshot = PRE_LOOK_EX_SNAPSHOT): GameSnapshot => ({
  ...base,
  levelProgress: {
    ...base.levelProgress,
    'look-ex': {
      profileId: 'p1',
      levelId: 'look-ex',
      stars: STAGE_STARS[0] as number,
      bestScore: 400,
      completedAt: Date.UTC(2026, 11, 3, 8),
      progress: 4,
      acceptedAt: Date.UTC(2026, 11, 3, 8),
      stageStars: STAGE_STARS,
    },
  },
});

const withLookExStars = (stars: number, stageStars: number[]): GameSnapshot => {
  const snapshot = withLookEx();
  const entry = snapshot.levelProgress['look-ex'];
  if (entry) {
    entry.stars = stars;
    entry.stageStars = stageStars;
  }
  return snapshot;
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

/** Reframe a code's payload at another version, or with fields patched in. */
const reframe = (code: string, version: number, patch: Record<string, unknown> = {}): string => {
  const payload = code.slice(code.indexOf('-') + 1, -9);
  const compact = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as Record<
    string,
    unknown
  >;
  const ascii = JSON.stringify({ ...compact, ...patch }).replace(
    /[\u0080-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
  const next = btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `M3D${version}-${next}-${crc32Hex(next)}`;
};

describe('M3D10 save code', () => {
  it('M3D10 adds only look-ex to the M3D8 level set', () => {
    expect(M3D10_LEVELS).toEqual([...M3D8_LEVELS, 'look-ex']);
  });

  it('look-ex stars write M3D10 and round-trip with the reward log and owner', () => {
    const encoded = encodeSaveCodeCurrent(withLookEx(), audio);
    expect(encoded).toMatch(/^M3D10-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    const decoded = decodeSaveCode(encoded);
    expect(decoded).toMatchObject({
      version: 10,
      owner: { learner: 'grade3', nickname: 'Minh Vũ' },
    });
    const { records } = importOfDecodedSaveCode(decoded, AT);
    expect(records.levels['look-ex']).toMatchObject({
      stars: STAGE_STARS[0],
      stageStars: STAGE_STARS,
    });
    expect(records.levels['look-wb']?.stageStars).toEqual([2, 3, 1]);
    expect(records.rewardLog).toEqual(PRE_LOOK_EX_LOG);
  });

  it('look-ex stars without a reward log still write M3D10, with no log imported', () => {
    const encoded = encodeSaveCodeCurrent(withLookEx(PRE_REWARD_LOG_SNAPSHOT), audio);
    expect(encoded).toMatch(/^M3D10-/);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encoded), AT);
    expect(records.levels['look-ex']?.stageStars).toEqual(STAGE_STARS);
    expect(records.rewardLog).toBeUndefined();
  });

  it('look-ex stars on stage 1 only write M3D10 and round-trip', () => {
    const encoded = encodeSaveCodeCurrent(withLookExStars(2, [2]), audio);
    expect(encoded).toMatch(/^M3D10-/);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encoded), AT);
    expect(records.levels['look-ex']).toMatchObject({ stars: 2, stageStars: [2] });
  });

  it('look-ex stars beyond stage 1 with zero level stars write M3D10 and round-trip', () => {
    const encoded = encodeSaveCodeCurrent(withLookExStars(0, [0, 2, 0, 3]), audio);
    expect(encoded).toMatch(/^M3D10-/);
    const { records } = importOfDecodedSaveCode(decodeSaveCode(encoded), AT);
    expect(records.levels['look-ex']).toMatchObject({ stars: 0, stageStars: [0, 2, 0, 3] });
  });

  it('a drifted stage-1-only look-ex record never writes a code import refuses', () => {
    const encoded = encodeSaveCodeCurrent(withLookExStars(0, [2]), audio);
    expect(decodeSaveCode(encoded).version).toBe(9);
  });

  it('no look-ex stars writes the exact code from before the slot existed', () => {
    expect(encodeSaveCodeCurrent(PRE_LOOK_EX_SNAPSHOT, audio)).toBe(PRE_LOOK_EX_M3D9_CODE);
    expect(encodeSaveCodeCurrent(PRE_REWARD_LOG_SNAPSHOT, audio)).toBe(PRE_REWARD_LOG_M3D8_CODE);
    const zeroed = withLookEx();
    const entry = zeroed.levelProgress['look-ex'];
    if (entry) {
      entry.stars = 0;
      entry.stageStars = Array.from({ length: 57 }, () => 0);
    }
    expect(encodeSaveCodeCurrent(zeroed, audio)).toBe(PRE_LOOK_EX_M3D9_CODE);
  });

  it('older codes still import exactly', () => {
    for (const old of [PRE_SLOT_M3D7_CODE, PRE_SLOT_M3D8_CODE]) {
      expect(importOfDecodedSaveCode(decodeSaveCode(old), AT)).toEqual(PRE_SLOT_IMPORT);
    }
    const m3d9 = decodeSaveCode(PRE_LOOK_EX_M3D9_CODE);
    expect(m3d9.version).toBe(9);
    const { records } = importOfDecodedSaveCode(m3d9, AT);
    expect(records.levels['look-wb']?.stageStars).toEqual([2, 3, 1]);
    expect(records.levels['look-ex']).toBeUndefined();
    expect(records.rewardLog).toEqual(PRE_LOOK_EX_LOG);
  });

  it('an M3D9 code naming look-ex drops that level and imports the rest', () => {
    const tuple = [1, 400, AT / 1000, 4, AT / 1000];
    const handWritten = reframe(PRE_LOOK_EX_M3D9_CODE, 9, {
      l: { 'look-wb': [2, 300, AT / 1000, 3, AT / 1000], 'look-ex': tuple },
      t: { 'look-wb': [2, 3, 1], 'look-ex': STAGE_STARS },
    });
    const { records } = importOfDecodedSaveCode(decodeSaveCode(handWritten), AT);
    expect(records.levels['look-ex']).toBeUndefined();
    expect(records.levels['look-wb']?.stageStars).toEqual([2, 3, 1]);
    expect(records.rewardLog).toEqual(PRE_LOOK_EX_LOG);
  });

  it('an older decoder meets M3D10 as a version error, never a partial import', () => {
    const encoded = encodeSaveCodeCurrent(withLookEx(), audio);
    // The shipped pre-M3D10 decoder only accepts a single-digit version.
    expect(/^M3D([1-9])-/.test(encoded)).toBe(false);
    expect(reason(() => decodeSaveCode(reframe(encoded, 11)))).toBe('version');
    // A claimed M3D10 with no look-ex stars is not a code export ever writes.
    expect(reason(() => decodeSaveCode(reframe(PRE_LOOK_EX_M3D9_CODE, 10)))).toBe('version');
  });
});
