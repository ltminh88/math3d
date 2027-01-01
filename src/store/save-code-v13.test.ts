// M3D13 save code: M3D12's fields plus the viet3 level slot. Written only when grade-3 Vietnamese
// has stars; without them export still writes the exact older code, so an older app meets this
// version only when there is Vietnamese progress it would otherwise drop.
import { describe, expect, it } from 'vitest';
import { VIET3_LEVEL } from '../viet3/viet3-access';
import { VIET3_STAGES } from '../viet3/viet3-stages';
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
import { M3D12_LEVELS } from './save-code-v12-payload';
import { M3D13_LEVELS } from './save-code-v13-payload';
import type { LevelProgress } from './save-schema';

const AT = Date.UTC(2027, 0, 2, 8);
/** Stars on every stage of the subject, a different count on each; the level's own are stage 1's. */
const STAGE_STARS = VIET3_STAGES.map((_, i) => ((i + 2) % 3) + 1);

const level = (levelId: string, stars: number, stageStars: number[]): LevelProgress => ({
  profileId: 'p1',
  levelId,
  stars,
  bestScore: 640,
  completedAt: AT,
  progress: 8,
  acceptedAt: AT,
  stageStars,
});

/** The grade-3 child on top of `base`, with viet3 as given. */
const withViet3 = (
  base: GameSnapshot,
  stars = 3,
  stageStars: number[] = STAGE_STARS,
): GameSnapshot => ({
  ...base,
  levelProgress: { ...base.levelProgress, viet3: level('viet3', stars, stageStars) },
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

/** A child of each older version: what it had before the slot existed, and the code for it. */
const withStarsOf = (levelId: string): GameSnapshot => ({
  ...PRE_MATH1_SNAPSHOT,
  levelProgress: {
    ...PRE_MATH1_SNAPSHOT.levelProgress,
    [levelId]: level(levelId, 3, [3, 2, 0, 1]),
  },
});
const OLDER: readonly (readonly [version: number, snapshot: GameSnapshot, code: string])[] = [
  [8, PRE_REWARD_LOG_SNAPSHOT, PRE_REWARD_LOG_M3D8_CODE],
  [9, PRE_LOOK_EX_SNAPSHOT, PRE_LOOK_EX_M3D9_CODE],
  [10, PRE_MATH1_SNAPSHOT, PRE_MATH1_M3D10_CODE],
  [11, withStarsOf('math1'), encodeSaveCodeCurrent(withStarsOf('math1'), audio)],
  [12, withStarsOf('viet1'), encodeSaveCodeCurrent(withStarsOf('viet1'), audio)],
];

describe('M3D13 save code', () => {
  it('adds only the slot of grade-3 Vietnamese to the M3D12 level set', () => {
    expect(M3D13_LEVELS).toEqual([...M3D12_LEVELS, VIET3_LEVEL]);
  });

  it.each(OLDER)(
    'viet3 stars on top of an M3D%i child write M3D13, and all of it comes back',
    (...row) => {
      const snapshot = withViet3(row[1]);
      const code = encodeSaveCodeCurrent(snapshot, audio);
      expect(code).toMatch(/^M3D13-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
      expect(decodeSaveCode(code)).toMatchObject({ version: 13 });
      const records = imported(code);
      expect(records.levels).toEqual(levelsOf(snapshot));
      expect(records.levels.viet3?.stageStars).toEqual(STAGE_STARS);
      expect(records.facts).toEqual(snapshot.factStats);
      expect(records.rewardLog).toEqual(snapshot.storedRewardLog);
      expect(records.wallet).toEqual(snapshot.wallet);
      expect(records.sessionCount).toBe(snapshot.sessionCount);
      expect(records.daily).toEqual(snapshot.daily);
    },
  );

  it.each([
    ['on stage 1 only', 2, [2]],
    ['beyond stage 1 with zero level stars', 0, [0, 2, 0, 3]],
  ])('viet3 stars %s write M3D13 and round-trip', (_, stars, stageStars) => {
    const code = encodeSaveCodeCurrent(withViet3(PRE_MATH1_SNAPSHOT, stars, stageStars), audio);
    expect(code).toMatch(/^M3D13-/);
    expect(imported(code).levels.viet3).toMatchObject({ stars, stageStars });
  });

  it.each(OLDER)(
    'no viet3 stars writes the M3D%i code to the letter',
    (version, snapshot, code) => {
      expect(code).toMatch(new RegExp(`^M3D${version}-`));
      expect(encodeSaveCodeCurrent(snapshot, audio)).toBe(code);
      for (const stageStars of [[], [0, 0], [2]]) {
        const viet3 = level('viet3', 0, stageStars);
        const starless = { ...snapshot, levelProgress: { ...snapshot.levelProgress, viet3 } };
        expect(encodeSaveCodeCurrent(starless, audio)).toBe(code);
      }
    },
  );

  it.each(OLDER)('an M3D%i code naming viet3 drops that level and imports the rest', (...row) => {
    const [version, , code] = row;
    const { l, t, ...compact } = compactOf(code);
    const naming = frame(version, {
      ...compact,
      l: { ...l, viet3: [3, 640, AT / 1000, 8, AT / 1000] },
      t: { ...t, viet3: STAGE_STARS },
    });
    expect(imported(naming)).toEqual(imported(code));
  });

  it('a claimed M3D13 without viet3 stars is a version error, and so is a later version', () => {
    for (const [, , code] of OLDER) expect(reason(frame(13, compactOf(code)))).toBe('version');
    const m3d13 = encodeSaveCodeCurrent(withViet3(PRE_MATH1_SNAPSHOT), audio);
    expect(reason(m3d13)).toBe('no error');
    expect(reason(frame(99, compactOf(m3d13)))).toBe('version');
  });

  it('a malformed M3D13 is refused whole', () => {
    const { p, ...compact } = compactOf(
      encodeSaveCodeCurrent(withViet3(PRE_MATH1_SNAPSHOT), audio),
    );
    expect(reason(frame(13, { ...compact, p }))).toBe('no error');
    for (const broken of [
      compact, // no owner
      { ...compact, p, rl: [] },
      { ...compact, p, l: { ...compact.l, viet3: [9, 640, 0, 8, 0] } },
      { ...compact, p, t: { ...compact.t, viet3: [3, 9] } },
      { ...compact, p, zz: 1 },
    ])
      expect(reason(frame(13, broken))).toBe('payload');
  });
});
