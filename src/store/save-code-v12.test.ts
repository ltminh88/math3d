// M3D12 save code: M3D11's fields plus the viet1 level slot. Written only when grade-1
// Vietnamese has stars; without them export still writes the exact older code, so an older
// app meets this version only when there is Vietnamese progress it would otherwise drop.
import { describe, expect, it } from 'vitest';
import { newFactStat } from '../learning/leitner-box';
import { VIET1_LEVEL } from '../learning/viet1-access';
import type { GameSnapshot } from './progress-repository';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeCurrent,
  importOfDecodedSaveCode,
  SaveCodeError,
} from './save-code-codec';
import { PRE_LOOK_EX_M3D9_CODE, PRE_LOOK_EX_SNAPSHOT } from './save-code-pre-look-ex-m3d9-fixture';
import { PRE_MATH1_M3D10_CODE, PRE_MATH1_SNAPSHOT } from './save-code-pre-math1-m3d10-fixture';
import {
  PRE_REWARD_LOG_AUDIO as audio,
  PRE_REWARD_LOG_M3D8_CODE,
  PRE_REWARD_LOG_SNAPSHOT,
} from './save-code-pre-reward-log-m3d8-fixture';
import { M3D11_LEVELS } from './save-code-v11-payload';
import { M3D12_LEVELS } from './save-code-v12-payload';
import type { LevelProgress } from './save-schema';

const AT = Date.UTC(2026, 11, 30, 8);
/** Stars on every one of the 24 Vietnamese stages, a different count on each. */
const STAGE_STARS = Array.from({ length: 24 }, (_, i) => ((i + 2) % 3) + 1);

const level = (levelId: string, stars: number, stageStars: number[]): LevelProgress => ({
  profileId: 'p1',
  levelId,
  stars,
  bestScore: 700,
  completedAt: AT,
  progress: 8,
  acceptedAt: AT,
  stageStars,
});

/** The grade-1 child on top of `base`: viet1 as given and one of its skills practised. */
const withViet1 = (
  base: GameSnapshot,
  stars = 3,
  stageStars: number[] = STAGE_STARS,
): GameSnapshot => ({
  ...base,
  profile: { ...base.profile, nickname: 'Bé', learner: 'grade1' },
  factStats: {
    ...base.factStats,
    'sk:viet1-stage1': {
      ...newFactStat(),
      attempts: 8,
      correct: 7,
      totalMs: 64000,
      box: 3,
      lastSeenAt: AT,
      lastSeenSession: 12,
      streak: 2,
    },
  },
  levelProgress: { ...base.levelProgress, viet1: level('viet1', stars, stageStars) },
});

const imported = (code: string) => importOfDecodedSaveCode(decodeSaveCode(code), AT).records;
const levelsOf = (snapshot: GameSnapshot) =>
  Object.fromEntries(
    Object.values(snapshot.levelProgress).map(({ profileId: _, levelId, ...rest }) => [
      levelId,
      rest,
    ]),
  );

type Compact = Record<string, Record<string, unknown>>;
const compactOf = (code: string): Compact =>
  JSON.parse(
    atob(
      code
        .slice(code.indexOf('-') + 1, -9)
        .replace(/-/g, '+')
        .replace(/_/g, '/'),
    ),
  );
const frame = (version: number, compact: unknown): string => {
  const ascii = JSON.stringify(compact).replace(
    /[\u0080-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
  const payload = btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `M3D${version}-${payload}-${crc32Hex(payload)}`;
};
const reason = (code: string): string => {
  try {
    decodeSaveCode(code);
  } catch (err) {
    if (err instanceof SaveCodeError) return err.reason;
    throw err;
  }
  return 'no error';
};

describe('M3D12 save code', () => {
  it('adds only the slot of grade-1 Vietnamese to the M3D11 level set', () => {
    expect(M3D12_LEVELS).toEqual([...M3D11_LEVELS, VIET1_LEVEL]);
  });

  it.each([
    ['alone', PRE_REWARD_LOG_SNAPSHOT],
    ['with a reward log', PRE_LOOK_EX_SNAPSHOT],
    ['with look-ex stars', { ...PRE_MATH1_SNAPSHOT, storedRewardLog: undefined }],
    ['with look-ex stars and a reward log', PRE_MATH1_SNAPSHOT],
  ])('viet1 stars %s write M3D12, and all of it comes back', (_, base) => {
    const snapshot = withViet1(base);
    const code = encodeSaveCodeCurrent(snapshot, audio);
    expect(code).toMatch(/^M3D12-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    expect(decodeSaveCode(code)).toMatchObject({
      version: 12,
      owner: { learner: 'grade1', nickname: 'Bé' },
    });
    const records = imported(code);
    expect(records.levels).toEqual(levelsOf(snapshot));
    expect(records.levels.viet1?.stageStars).toEqual(STAGE_STARS);
    expect(records.facts).toEqual(snapshot.factStats);
    expect(records.rewardLog).toEqual(snapshot.storedRewardLog);
    expect(records.wallet).toEqual(snapshot.wallet);
    expect(records.sessionCount).toBe(snapshot.sessionCount);
    expect(records.daily).toEqual(snapshot.daily);
  });

  it('viet1 stars beside math1 stars write M3D12 and both come back', () => {
    const base = withViet1(PRE_MATH1_SNAPSHOT);
    const snapshot: GameSnapshot = {
      ...base,
      levelProgress: {
        ...base.levelProgress,
        math1: level('math1', 2, [2, 1, 0, 3]),
      },
    };
    const code = encodeSaveCodeCurrent(snapshot, audio);
    expect(code).toMatch(/^M3D12-/);
    expect(imported(code).levels).toEqual(levelsOf(snapshot));
  });

  it.each([
    ['on stage 1 only', 2, [2]],
    ['beyond stage 1 with zero level stars', 0, [0, 2, 0, 3]],
  ])('viet1 stars %s write M3D12 and round-trip', (_, stars, stageStars) => {
    const code = encodeSaveCodeCurrent(withViet1(PRE_MATH1_SNAPSHOT, stars, stageStars), audio);
    expect(code).toMatch(/^M3D12-/);
    expect(imported(code).levels.viet1).toMatchObject({ stars, stageStars });
  });

  it('no viet1 stars writes the exact code from before the slot existed', () => {
    for (const [snapshot, code] of [
      [PRE_REWARD_LOG_SNAPSHOT, PRE_REWARD_LOG_M3D8_CODE],
      [PRE_LOOK_EX_SNAPSHOT, PRE_LOOK_EX_M3D9_CODE],
      [PRE_MATH1_SNAPSHOT, PRE_MATH1_M3D10_CODE],
    ] as const) {
      expect(encodeSaveCodeCurrent(snapshot, audio)).toBe(code);
      for (const stageStars of [[], [0, 0], [2]]) {
        const { levelProgress } = snapshot;
        const viet1 = level('viet1', 0, stageStars);
        const starless = { ...snapshot, levelProgress: { ...levelProgress, viet1 } };
        expect(encodeSaveCodeCurrent(starless, audio)).toBe(code);
      }
    }
  });

  it('an old M3D11 code imports whole, losing nothing', () => {
    const base = withViet1(PRE_MATH1_SNAPSHOT, 0, []);
    const snapshot: GameSnapshot = {
      ...base,
      levelProgress: { ...base.levelProgress, math1: level('math1', 3, [3, 2, 0, 1]) },
    };
    delete (snapshot.levelProgress as Record<string, unknown>).viet1;
    const code = encodeSaveCodeCurrent(snapshot, audio);
    expect(code).toMatch(/^M3D11-/);
    const records = imported(code);
    expect(records.levels).toEqual(levelsOf(snapshot));
    expect(records.facts).toEqual(snapshot.factStats);
    expect(records.rewardLog).toEqual(snapshot.storedRewardLog);
  });

  it.each([
    [8, PRE_REWARD_LOG_M3D8_CODE],
    [9, PRE_LOOK_EX_M3D9_CODE],
    [10, PRE_MATH1_M3D10_CODE],
  ])('an M3D%i code naming viet1 drops that level and imports the rest', (version, code) => {
    const { l, t, ...compact } = compactOf(code);
    const naming = frame(version, {
      ...compact,
      l: { ...l, viet1: [3, 700, AT / 1000, 8, AT / 1000] },
      t: { ...t, viet1: STAGE_STARS },
    });
    expect(imported(naming)).toEqual(imported(code));
  });

  it('a claimed M3D12 without viet1 stars is a version error, and so is a later version', () => {
    for (const code of [PRE_REWARD_LOG_M3D8_CODE, PRE_LOOK_EX_M3D9_CODE, PRE_MATH1_M3D10_CODE])
      expect(reason(frame(12, compactOf(code)))).toBe('version');
    const m3d11 = encodeSaveCodeCurrent(
      {
        ...PRE_MATH1_SNAPSHOT,
        levelProgress: {
          ...PRE_MATH1_SNAPSHOT.levelProgress,
          math1: level('math1', 3, [3, 2]),
        },
      },
      audio,
    );
    expect(m3d11).toMatch(/^M3D11-/);
    expect(reason(frame(12, compactOf(m3d11)))).toBe('version');
    const m3d12 = encodeSaveCodeCurrent(withViet1(PRE_MATH1_SNAPSHOT), audio);
    expect(reason(frame(13, compactOf(m3d12)))).toBe('version');
  });

  it('a malformed M3D12 is refused whole', () => {
    const { p, ...compact } = compactOf(
      encodeSaveCodeCurrent(withViet1(PRE_MATH1_SNAPSHOT), audio),
    );
    expect(reason(frame(12, { ...compact, p }))).toBe('no error');
    for (const broken of [
      compact, // no owner
      { ...compact, p, rl: [] },
      { ...compact, p, l: { ...compact.l, viet1: [9, 700, 0, 8, 0] } },
      { ...compact, p, t: { ...compact.t, viet1: [3, 9] } },
      { ...compact, p, zz: 1 },
    ])
      expect(reason(frame(12, broken))).toBe('payload');
  });
});
