// M3D11 save code: M3D10's fields plus the math1 level slot. Written only when grade-1 maths
// has stars; without them export still writes the exact M3D8/M3D9/M3D10 code, so an older app
// meets this version only when there is grade-1 maths progress to carry.
import { describe, expect, it } from 'vitest';
import { GRADE1_ENTRIES } from '../grade1/grade1-skill-entries';
import { divKey, mulKey, skillKey } from '../learning/fact-key';
import { GRADE1_MATHS_LEVEL } from '../learning/grade1-maths-access';
import type { FactStat } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import { PLACEMENT_BY_ID } from '../shop/cosmetic-anchors';
import type { GameSnapshot } from './progress-repository';
import { MAX_REWARD_LOG } from './reward-log';
import {
  crc32Hex,
  decodeSaveCode,
  encodeSaveCodeCurrent,
  importOfDecodedSaveCode,
  MAX_SAVE_CODE_CHARS,
  SaveCodeError,
} from './save-code-codec';
import { PRE_LOOK_EX_M3D9_CODE, PRE_LOOK_EX_SNAPSHOT } from './save-code-pre-look-ex-m3d9-fixture';
import { PRE_MATH1_M3D10_CODE, PRE_MATH1_SNAPSHOT } from './save-code-pre-math1-m3d10-fixture';
import {
  PRE_REWARD_LOG_AUDIO as audio,
  PRE_REWARD_LOG_M3D8_CODE,
  PRE_REWARD_LOG_SNAPSHOT,
} from './save-code-pre-reward-log-m3d8-fixture';
import { tuplesToSkillStats } from './save-code-v3-skills';
import { MAX_SKILL_TUPLES, tuplesToSkillStatsLenient } from './save-code-v5-skills-lenient';
import { M3D10_LEVELS } from './save-code-v10-payload';
import { M3D11_LEVELS } from './save-code-v11-payload';
import type { LevelProgress } from './save-schema';
import { MAX_STAGES } from './stage-limits';

const AT = Date.UTC(2026, 11, 27, 8);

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

/** The grade-1 child on top of `base`: math1 as given and one of its skills practised. */
const withMath1 = (
  base: GameSnapshot,
  stars = 3,
  stageStars: number[] = [3, 2, 0, 1],
): GameSnapshot => ({
  ...base,
  profile: { ...base.profile, nickname: 'Bé', learner: 'grade1' },
  factStats: {
    ...base.factStats,
    'sk:g1-count-to-5': {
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
  levelProgress: { ...base.levelProgress, math1: level('math1', stars, stageStars) },
});

const imported = (code: string) => importOfDecodedSaveCode(decodeSaveCode(code), AT).records;
/** A snapshot's levels in the shape an import has them. */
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

describe('M3D11 save code', () => {
  it('adds only the slot of grade-1 maths to the M3D10 level set', () => {
    expect(M3D11_LEVELS).toEqual([...M3D10_LEVELS, GRADE1_MATHS_LEVEL]);
  });

  it.each([
    ['alone', PRE_REWARD_LOG_SNAPSHOT],
    ['with a reward log', PRE_LOOK_EX_SNAPSHOT],
    ['with look-ex stars', { ...PRE_MATH1_SNAPSHOT, storedRewardLog: undefined }],
    ['with look-ex stars and a reward log', PRE_MATH1_SNAPSHOT],
  ])('math1 stars %s write M3D11, and all of it comes back', (_, base) => {
    const snapshot = withMath1(base);
    const code = encodeSaveCodeCurrent(snapshot, audio);
    expect(code).toMatch(/^M3D11-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    expect(decodeSaveCode(code)).toMatchObject({
      version: 11,
      owner: { learner: 'grade1', nickname: 'Bé' },
    });
    const records = imported(code);
    expect(records.levels).toEqual(levelsOf(snapshot));
    expect(records.facts).toEqual(snapshot.factStats);
    expect(records.rewardLog).toEqual(snapshot.storedRewardLog);
    expect(records.wallet).toEqual(snapshot.wallet);
    expect(records.sessionCount).toBe(snapshot.sessionCount);
    expect(records.daily).toEqual(snapshot.daily);
  });

  it.each([
    ['on stage 1 only', 2, [2]],
    ['beyond stage 1 with zero level stars', 0, [0, 2, 0, 3]],
  ])('math1 stars %s write M3D11 and round-trip', (_, stars, stageStars) => {
    const code = encodeSaveCodeCurrent(withMath1(PRE_MATH1_SNAPSHOT, stars, stageStars), audio);
    expect(code).toMatch(/^M3D11-/);
    expect(imported(code).levels.math1).toMatchObject({ stars, stageStars });
  });

  it('no math1 stars writes the exact code from before the slot existed', () => {
    for (const [snapshot, code] of [
      [PRE_REWARD_LOG_SNAPSHOT, PRE_REWARD_LOG_M3D8_CODE],
      [PRE_LOOK_EX_SNAPSHOT, PRE_LOOK_EX_M3D9_CODE],
      [PRE_MATH1_SNAPSHOT, PRE_MATH1_M3D10_CODE],
    ] as const) {
      expect(encodeSaveCodeCurrent(snapshot, audio)).toBe(code);
      // Opened but not finished, and a drifted record that writes no star: import refuses a
      // code of this version without stars, so neither may turn one out.
      for (const stageStars of [[], [0, 0], [2]]) {
        const { levelProgress } = snapshot;
        const math1 = level('math1', 0, stageStars);
        const starless = { ...snapshot, levelProgress: { ...levelProgress, math1 } };
        expect(encodeSaveCodeCurrent(starless, audio)).toBe(code);
      }
    }
  });

  it.each([
    [8, PRE_REWARD_LOG_M3D8_CODE],
    [9, PRE_LOOK_EX_M3D9_CODE],
    [10, PRE_MATH1_M3D10_CODE],
  ])('an M3D%i code naming math1 drops that level and imports the rest', (version, code) => {
    const { l, t, ...compact } = compactOf(code);
    const naming = frame(version, {
      ...compact,
      l: { ...l, math1: [3, 700, AT / 1000, 8, AT / 1000] },
      t: { ...t, math1: [3, 2, 0, 1] },
    });
    expect(imported(naming)).toEqual(imported(code));
  });

  it('a claimed M3D11 without math1 stars is a version error, and so is a later version', () => {
    for (const code of [PRE_REWARD_LOG_M3D8_CODE, PRE_LOOK_EX_M3D9_CODE, PRE_MATH1_M3D10_CODE])
      expect(reason(frame(11, compactOf(code)))).toBe('version');
    const m3d11 = encodeSaveCodeCurrent(withMath1(PRE_MATH1_SNAPSHOT), audio);
    expect(reason(frame(12, compactOf(m3d11)))).toBe('version');
  });

  it('a malformed M3D11 is refused whole', () => {
    const { p, ...compact } = compactOf(
      encodeSaveCodeCurrent(withMath1(PRE_MATH1_SNAPSHOT), audio),
    );
    expect(reason(frame(11, { ...compact, p }))).toBe('no error');
    for (const broken of [
      compact, // no owner
      { ...compact, p, rl: [] },
      { ...compact, p, l: { ...compact.l, math1: [9, 700, 0, 8, 0] } },
      { ...compact, p, t: { ...compact.t, math1: [3, 9] } },
      { ...compact, p, zz: 1 },
    ])
      expect(reason(frame(11, broken))).toBe('payload');
  });
});

describe('skill stats of both lists in a save code', () => {
  const IDS = [...SKILL_CATALOG, ...GRADE1_ENTRIES].map(({ id }) => id);

  it('every skill of grade 3, English and grade 1 fits in one code', () => {
    const tuples = IDS.map((id) => [id, 3, 2, 900, 2, 1, 0]);
    for (const decode of [tuplesToSkillStats, tuplesToSkillStatsLenient])
      expect(Object.keys(decode(tuples) ?? {})).toEqual(IDS.map(skillKey));
    expect(IDS.length).toBeLessThanOrEqual(MAX_SKILL_TUPLES);
  });

  it('the longest code years of play can write stays under the limit and comes back', () => {
    const full: FactStat = {
      ...newFactStat(),
      attempts: 9999,
      correct: 9999,
      totalMs: 99_999_999,
      box: 5,
      lastSeenAt: AT,
      lastSeenSession: 99_999,
      streak: 999,
      fluent: true,
    };
    const snapshot = withMath1(PRE_MATH1_SNAPSHOT);
    snapshot.profile.nickname = 'ễ'.repeat(40);
    for (let a = 1; a <= 10; a++)
      for (let b = 1; b <= 10; b++)
        for (const key of [mulKey(a, b), divKey(a * b, b)])
          snapshot.factStats[key] = { ...full, errs: [100, 81, 72] };
    for (const id of IDS) snapshot.factStats[skillKey(id)] = full;
    for (const id of M3D11_LEVELS)
      snapshot.levelProgress[id] = level(id, 3, new Array(MAX_STAGES).fill(3));
    snapshot.ownedCosmetics = Object.keys(PLACEMENT_BY_ID);
    snapshot.storedRewardLog = Array.from({ length: MAX_REWARD_LOG }, (_, i) => ({
      entryId: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
      rewardId: 'reward-gift-20k',
      at: AT + i,
      status: 'used',
      givenAt: AT + i,
      usedAt: AT + i,
    }));
    const code = encodeSaveCodeCurrent(snapshot, audio);
    expect(code).toMatch(/^M3D11-/);
    expect(code.length).toBeLessThan(MAX_SAVE_CODE_CHARS);
    const records = imported(code);
    expect(records.levels).toEqual(levelsOf(snapshot));
    expect(records.facts).toEqual(snapshot.factStats);
    expect(records.rewardLog).toHaveLength(MAX_REWARD_LOG);
  });
});
