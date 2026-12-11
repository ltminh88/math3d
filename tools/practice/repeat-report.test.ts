// Repeat baseline report (anti-repeat Phase 1): one deterministic report that
// says, per skill x tier and per run type, how many distinct items and shapes
// a child can meet and how often a run repeats an item from itself or the
// last 5 runs. Skipped unless REPEAT_REPORT=1; writes the markdown + json
// under the plan's reports/ dir. Two runs give byte-identical output.
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lookUnitForStage } from '../../src/english/content/look/look-units';
import { lookWbUnitForStage } from '../../src/english/content/look-wb/look-wb-units';
import { newKindStageSkills } from '../../src/english/content/new-kind-stage-skills';
import { unitForStage } from '../../src/english/content/units';
import { generateItem } from '../../src/english/engine/item-generators';
import { kindsForSkill } from '../../src/english/engine/item-planner';
import type {
  EnglishBookId,
  EnglishItemKind,
  EnglishSkillId,
  EnglishUnit,
} from '../../src/english/english-types';
import { ALL_LESSONS } from '../../src/learning/kntt-lesson-index';
import { pick } from '../../src/learning/seeded-rng';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { CITY_REASONING_SKILLS } from '../../src/levels/city/city-stage-plan';
import { FIELD_REASONING_SKILLS } from '../../src/levels/field/field-stage-plan';
import { FOREST_REASONING_SKILLS } from '../../src/levels/forest/forest-stage-plan';
import { GARDEN_ADD_SUB_SKILLS } from '../../src/levels/garden/garden-add-sub-slots';
import { TOWER_REASONING_SKILLS } from '../../src/levels/tower/tower-stage-plan';
import { buildLastRunOverlapReport } from './last-run-overlap-table';
import {
  countSignatures,
  countSkill,
  countStoryContexts,
  drawSkillItem,
  type PoolCount,
} from './pool-counting';
import {
  countShapes,
  REPEAT_SEED,
  type RunRecord,
  recordRuns,
  shapeSignature,
} from './repeat-metrics';
import {
  lessonSeedFor,
  simulateDailyDays,
  simulateDailyReplay,
  simulateLessonRuns,
  simulateLevelRounds,
  syntheticDailyStats,
} from './repeat-run-simulators';

/** Pool counting params from the research baseline (2000 draws, seed 20261113). */
const POOL_OPTS = { draws: 2000, trials: 10, cap: 300, seed: REPEAT_SEED };
const LESSON_REPLAYS = 10;
const DAILY_DAYS = 30;
const LEVEL_ROUNDS = 50;
const START_DAY = 20000;
const LEVELS = [
  { level: 'field', skills: FIELD_REASONING_SKILLS },
  { level: 'forest', skills: FOREST_REASONING_SKILLS },
  { level: 'city', skills: CITY_REASONING_SKILLS },
  { level: 'tower', skills: TOWER_REASONING_SKILLS },
] as const;

interface SkillRow {
  skill: string;
  family: string;
  lesson: string;
  t1: PoolCount;
  t2: PoolCount;
  t3: PoolCount;
  shapes: number;
}
interface RunRow {
  name: string;
  items: number;
  inRun: number;
  seenPrev: number;
  seenPct: number;
}

const sum = (rs: RunRecord[], f: (r: RunRecord) => number): number =>
  rs.reduce((a, r) => a + f(r), 0);
const toRunRow = (name: string, rs: RunRecord[]): RunRow => {
  const items = sum(rs, (r) => r.items.length);
  const inRun = sum(rs, (r) => r.inRunRepeats);
  const seenPrev = sum(rs, (r) => r.seenInPreviousRuns);
  return { name, items, inRun, seenPrev, seenPct: items === 0 ? 0 : seenPrev / items };
};

/**
 * Builds the repeat tables. Plain by default (the Phase 1 baseline shape);
 * `freshDraw` routes lesson/daily/level draws through drawFreshItem (Phases
 * 2–4), and `includeGarden` adds one garden row (50 runs, one add/sub round
 * each — Phase 9). Table A is pool counting, so fresh draw never changes it.
 */
function buildBaseline(opts: { freshDraw?: boolean; includeGarden?: boolean } = {}): {
  md: string;
  json: string;
} {
  const skills = SKILL_CATALOG.filter((s) => s.family !== 'english');
  const tableA: SkillRow[] = skills.map((s) => ({
    skill: s.id,
    family: s.family,
    lesson: s.lesson,
    t1: countSkill(s.id, 1, POOL_OPTS),
    t2: countSkill(s.id, 2, POOL_OPTS),
    t3: countSkill(s.id, 3, POOL_OPTS),
    shapes: countShapes(s.id, 1),
  }));
  tableA.sort(
    (a, b) =>
      Math.min(a.t1.distinct, a.t2.distinct, a.t3.distinct) -
        Math.min(b.t1.distinct, b.t2.distinct, b.t3.distinct) || (a.skill < b.skill ? -1 : 1),
  );
  const lessonRuns = new Map<number, RunRecord[]>();
  const sigCounts = new Map<string, number>();
  for (const lesson of ALL_LESSONS) {
    const runs = simulateLessonRuns(lesson.n, LESSON_REPLAYS, { freshDraw: opts.freshDraw });
    lessonRuns.set(lesson.n, runs);
    for (const r of runs) for (const s of r.items) sigCounts.set(s, (sigCounts.get(s) ?? 0) + 1);
  }
  const tableB: RunRow[] = ALL_LESSONS.map((l) =>
    toRunRow(`B${l.n} ${l.titleVi}`, lessonRuns.get(l.n) as RunRecord[]),
  ).sort((a, b) => b.seenPct - a.seenPct || b.inRun - a.inRun);
  const dailyStats = syntheticDailyStats(
    skills.map((s) => s.id),
    START_DAY,
  );
  const dailyRuns = simulateDailyDays(dailyStats, DAILY_DAYS, {
    startDay: START_DAY,
    freshDraw: opts.freshDraw,
  });
  const tableC = toRunRow('daily (30 days)', dailyRuns);
  const tableD: RunRow[] = LEVELS.map((l, i) =>
    toRunRow(
      l.level,
      simulateLevelRounds(l.skills, LEVEL_ROUNDS, REPEAT_SEED + i, { freshDraw: opts.freshDraw }),
    ),
  );
  if (opts.includeGarden) {
    // Garden: one add/sub round per run, drawn fresh like the level rounds.
    tableD.push(
      toRunRow(
        'garden',
        simulateLevelRounds(GARDEN_ADD_SUB_SKILLS, LEVEL_ROUNDS, REPEAT_SEED + LEVELS.length, {
          freshDraw: opts.freshDraw,
        }),
      ),
    );
  }
  const topRepeaters = [...sigCounts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 20)
    .map(([signature, count]) => ({ signature, count }));
  const below60 = tableA.filter(
    (r) => Math.min(r.t1.distinct, r.t2.distinct, r.t3.distinct) < 60,
  ).length;
  const data = {
    seed: REPEAT_SEED,
    windowK: 5,
    lessonReplays: LESSON_REPLAYS,
    dailyDays: DAILY_DAYS,
    levelRounds: LEVEL_ROUNDS,
    freshDraw: opts.freshDraw ?? false,
    garden: opts.includeGarden ?? false,
    below60,
    tableA,
    tableB,
    tableC,
    tableD,
    topRepeaters,
  };
  const cell = (r: PoolCount): string => `${r.distinct} (med ${r.medianBeforeRepeat ?? '>300'})`;
  const runLine = (r: RunRow): string =>
    `| ${r.name} | ${r.items} | ${r.inRun} | ${r.seenPrev} | ${(r.seenPct * 100).toFixed(1)}% |`;
  const md = [
    opts.freshDraw
      ? '# Repeat after (anti-repeat Phase 9)'
      : '# Repeat baseline (anti-repeat Phase 1)',
    '',
    `Measured on main with seed ${REPEAT_SEED}: 2000 draws per skill x tier (median over 10 trials, cap 300), shapes from 1000 tier-1 draws, ${LESSON_REPLAYS} replays per lesson, ${DAILY_DAYS} daily days, ${LEVEL_ROUNDS} level rounds. Window K = 5 previous runs. English ids have no \`itemForSkill\` generator and are skipped (${SKILL_CATALOG.length - skills.length} ids). Lesson sims use the default renderable filter; the game additionally drops unrenderable keys. Level lists are the base stage lists (stages 1-3). Daily profile: every non-English skill attempted once, boxes spread 1-5, all due on day 0.${opts.freshDraw ? ' Fresh draw ON: lesson/daily/level/garden draws skip items in `seen` (Phases 2–4 + 9).' : ''}${opts.includeGarden ? ' Garden: 50 runs, one add/sub round each (six B2 formats).' : ''}`,
    '',
    `## Targets (plan.md): T2 — ${below60} skill x tier cells below 60 distinct in 2000 draws. Worst lesson seen-in-previous-5: ${tableB[0]?.name} at ${((tableB[0]?.seenPct ?? 0) * 100).toFixed(1)}%.`,
    '',
    '## A. Distinct items + shapes per skill x tier (worst first)',
    '',
    '| skill | family | lesson | tier 1 | tier 2 | tier 3 | shapes (t1) |',
    '|---|---|---|---|---|---|---|',
    ...tableA.map(
      (r) =>
        `| ${r.skill} | ${r.family} | ${r.lesson} | ${cell(r.t1)} | ${cell(r.t2)} | ${cell(r.t3)} | ${r.shapes} |`,
    ),
    '',
    '## B. Lesson replays (10 replays each, worst first)',
    '',
    '| lesson | items | in-run repeats | seen in previous 5 | seen % |',
    '|---|---|---|---|---|',
    ...tableB.map(runLine),
    '',
    '## C. Daily (30 days)',
    '',
    '| run | items | in-run repeats | seen in previous 5 | seen % |',
    '|---|---|---|---|---|',
    runLine(tableC),
    '',
    '## D. Level reasoning rounds (50 rounds each)',
    '',
    '| level | items | in-run repeats | seen in previous 5 | seen % |',
    '|---|---|---|---|---|',
    ...tableD.map(runLine),
    '',
    '## Top 20 repeaters (lesson replays, signature + count)',
    '',
    '| signature | count |',
    '|---|---|',
    ...topRepeaters.map((t) => `| \`${t.signature}\` | ${t.count} |`),
    '',
  ].join('\n');
  return { md, json: JSON.stringify(data, null, 2) };
}

describe('repeat meter guard', () => {
  it('shapeSignature keeps the frame, drops numbers and answers', () => {
    const a = drawSkillItem('add-sub-1000', 1, () => 0.1);
    const a2 = drawSkillItem('add-sub-1000', 1, () => 0.1);
    const b = drawSkillItem('add-sub-1000', 1, () => 0.9);
    // Same draw -> same shape; the add frame and the sub frame differ.
    expect(shapeSignature(a)).toBe(shapeSignature(a2));
    expect(shapeSignature(a)).not.toBe(shapeSignature(b));
    expect(shapeSignature(a)).not.toContain('=');
    expect(shapeSignature(a).split('|')[0]).toBe(a.story.key);
    expect(shapeSignature(drawSkillItem('mul-tens-mental', 1, () => 0.1))).not.toBe(
      shapeSignature(a),
    );
  });

  it('lessonSeedFor moves with attempts (replays re-plan)', () => {
    const s1 = lessonSeedFor(7, 'repeat-meter', 10);
    expect(lessonSeedFor(7, 'repeat-meter', 10)).toBe(s1);
    expect(lessonSeedFor(7, 'repeat-meter', 16)).not.toBe(s1);
    expect(lessonSeedFor(8, 'repeat-meter', 10)).not.toBe(s1);
  });

  it('recordRuns counts in-run and previous-5 repeats', () => {
    const rs = recordRuns([['a', 'b', 'a'], ['b', 'c'], ['a']]);
    expect(rs[0]).toMatchObject({ inRunRepeats: 1, seenInPreviousRuns: 0 });
    expect(rs[1]).toMatchObject({ inRunRepeats: 0, seenInPreviousRuns: 1 });
    expect(rs[2]).toMatchObject({ inRunRepeats: 0, seenInPreviousRuns: 1 });
  });

  it('sims are deterministic', () => {
    expect(simulateLessonRuns(7, 2)).toEqual(simulateLessonRuns(7, 2));
    const stats = syntheticDailyStats(['mul-tens-mental', 'add-sub-1000'], START_DAY);
    expect(simulateDailyDays(stats, 2, { startDay: START_DAY })).toEqual(
      simulateDailyDays(stats, 2, { startDay: START_DAY }),
    );
    expect(simulateLevelRounds(FIELD_REASONING_SKILLS, 5, REPEAT_SEED)).toEqual(
      simulateLevelRounds(FIELD_REASONING_SKILLS, 5, REPEAT_SEED),
    );
  });

  it('meas-temperature tier 1 has 35 distinct prompts (R254 per-place ranges)', () => {
    // R254: 31 per-place readings (7 + 6 + 5 + 5 + 4 + 4) + 4 estimate situations.
    expect(countSkill('meas-temperature', 1, POOL_OPTS).distinct).toBe(35);
  });

  it('math P7: large-number forms add shapes, pools stay wide', () => {
    // Measured 2026-12-03, report params (2000 draws), distinct T1/T2/T3 before
    // -> after the Phase 7 forms: read-write-10000 1835/1642/1533 -> 1935/1406/1348,
    // read-write-100000 1983/1975/1856 -> 1987/1635/1589, compare-10000
    // 2000/2000/1987 -> 2000/1989/1990, compare-100000 2000/2000/1997 ->
    // 2000/2000/1998, place-value-10000 1895/1780/1783 -> 1907/1844/1828,
    // expand-100000 1954/1598/1956 -> 1973/1617/1952. The read/write T2/T3 dip
    // is the round-number runs (neighbours, sequences, number line) sharing the
    // draw; every pool stays far above a run's length. Story shapes per tier:
    // M6 (measured 2026-12-07, 2000 draws): the second situations add one story
    // key per tier — compare-10000 [1,2,2] -> [2,3,3], compare-100000 [1,1,2] ->
    // [2,2,3], expand-100000 [1,1,2] -> [2,2,3]; pools stay wide (>= 1300).
    const shapes: Record<string, readonly [number, number, number]> = {
      'num-read-write-10000': [4, 8, 8],
      'num-read-write-100000': [4, 8, 8],
      'num-compare-10000': [2, 3, 3],
      'num-compare-100000': [2, 2, 3],
      'num-place-value-10000': [2, 3, 4],
      'num-expand-100000': [2, 2, 3],
    };
    for (const [skillId, want] of Object.entries(shapes))
      for (const tier of [1, 2, 3] as const) {
        expect(countStoryContexts(skillId, tier, 2000), `${skillId} t${tier} shapes`).toHaveLength(
          want[tier - 1] as number,
        );
        expect(
          countSkill(skillId, tier, POOL_OPTS).distinct,
          `${skillId} t${tier} distinct`,
        ).toBeGreaterThanOrEqual(1300);
      }
  });

  it('phase 06: widened length pools clear their bars', () => {
    // Phase 6 widens the pools that can grow; the meter is the guard.
    // (meas-mm-convert T1 and meas-len-convert-far are curriculum-bound —
    // ceilings 20 and 42 pairs, allow-listed per R112/R113; their bars below
    // assert the pairs ceilings as floors, and the 4 story nouns lift the
    // measured distinct counts above them: 20×4=80, 42×4=168.)
    for (const tier of [1, 2, 3] as const) {
      expect(
        countSkill('meas-len-choose-unit', tier, POOL_OPTS).distinct,
        `choose-unit t${tier}`,
      ).toBeGreaterThanOrEqual(100);
    }
    expect(countSkill('meas-len-convert-far', 1, POOL_OPTS).distinct).toBeGreaterThanOrEqual(40);
    expect(countSkill('meas-len-convert-far', 2, POOL_OPTS).distinct).toBeGreaterThanOrEqual(42);
    expect(countSkill('meas-len-convert-far', 3, POOL_OPTS).distinct).toBeGreaterThanOrEqual(42);
    // R295 (B1): the ruler object must fit the drawn length, so the pool is
    // the realistic (object, length) pairs only — t1 measured 29, not 60.
    expect(countSkill('meas-ruler-read', 1, POOL_OPTS).distinct).toBeGreaterThanOrEqual(25);
  });

  it('Math P10: polyline and collinear-point pools clear their bars', () => {
    // Measured 2026-12-03 (2000 draws): polyline 1908 / 1811 / 1935, collinear
    // 2000 at every tier. The bars keep a margin under those numbers.
    for (const tier of [1, 2, 3] as const) {
      expect(countSkill('geo-polyline-length', tier, POOL_OPTS).distinct).toBeGreaterThanOrEqual(
        1500,
      );
      expect(countSkill('geo-collinear', tier, POOL_OPTS).distinct).toBeGreaterThanOrEqual(1500);
    }
  }, 60_000);
  it('Math P11: solids, lettered figures, circle in a square and cm² widen their pools', () => {
    // Measured 2026-12-04 (2000 draws), legacy board draw -> dialog with the P11 forms:
    // geo-solid-identify 452 / 2000 / 2000 -> 1367 / 2000 / 1999; geo-shape-classify
    // 2000 / 2000 / 2000 -> 1999 / 2000 / 1810 (T3: rect-opposite is ~280 side pairs);
    // geo-radius-diameter 12 / 24 / 32 -> 12 / 62 / 50 (T1 has no new form: its 12 radii are
    // the ceiling); meas-area-count 1972 / 2000 / 2000 -> 1984 / 2000 / 2000.
    const bars: Record<string, readonly [number, number, number]> = {
      'geo-solid-identify': [1200, 1800, 1800],
      'geo-shape-classify': [1800, 1800, 1650],
      'geo-radius-diameter': [12, 55, 45],
      'meas-area-count': [1800, 1800, 1800],
    };
    for (const [skillId, want] of Object.entries(bars))
      for (const tier of [1, 2, 3] as const)
        expect(
          countSkill(skillId, tier, POOL_OPTS).distinct,
          `${skillId} t${tier}`,
        ).toBeGreaterThanOrEqual(want[tier - 1] as number);
  }, 60_000);
  it('Toán P6: time forms and time-unit-convert pools clear their bars', () => {
    // Measured 2026-12-04 (2000 draws). clock-elapsed-minutes before -> after the
    // end-after / start-before forms: 529 / 1123 / 1385 -> 719 / 1156 / 1328 (T3 dips:
    // half the draws now come from realistic activity windows). The T1 bar sits above
    // the old pool, so dropping a form fails loudly. time-set-clock (kem-set from T2):
    // 48 / 204 / 817. time-unit-convert: 14 / 123 / 177 — T1 is curriculum-bound
    // (3 + 3 + 5 + 3 "a big unit = ? small units" facts), pinned as its ceiling.
    const bars: Record<string, readonly [number, number, number]> = {
      'clock-elapsed-minutes': [650, 1050, 1200],
      'time-set-clock': [48, 180, 750],
      'time-unit-convert': [14, 110, 160],
    };
    for (const [skillId, want] of Object.entries(bars))
      for (const tier of [1, 2, 3] as const)
        expect(
          countSkill(skillId, tier, POOL_OPTS).distinct,
          `${skillId} t${tier}`,
        ).toBeGreaterThanOrEqual(want[tier - 1] as number);
  }, 60_000);
  it('Toán P8: the two table-fact skills clear their bars', () => {
    // Measured 2026-12-04 (2000 draws). mul-div-zero-one: 54 / 918 / 732 — T1 is
    // curriculum-bound (6 rules × n = 2..10, the rule-calc form only), pinned as its
    // ceiling; T2 adds a classmate's claim, T3 the missing number. table-facts-compare:
    // 304 / 1237 / 1108 (T1 compares facts of tables 2 and 5 only).
    const bars: Record<string, readonly [number, number, number]> = {
      'mul-div-zero-one': [54, 850, 680],
      'table-facts-compare': [280, 1150, 1000],
    };
    for (const [skillId, want] of Object.entries(bars))
      for (const tier of [1, 2, 3] as const)
        expect(
          countSkill(skillId, tier, POOL_OPTS).distinct,
          `${skillId} t${tier}`,
        ).toBeGreaterThanOrEqual(want[tier - 1] as number);
  }, 60_000);
  it('Toán P9: gấp/giảm, choose-sign and the missing-digit forms clear their bars', () => {
    // Measured 2026-12-04 (2000 draws). New: times-more-vs-times 926 / 842 / 1104 (gấp and
    // giảm; T2+ half contrast items, whose (a, n) pairs are curriculum-bound: four distinct
    // results ≤ 100), expr-choose-sign 166 / 1031 / 1756 (T1: b 2–5, a ≤ 20). Forms added,
    // before -> after: mul-3d-1d 178 / 447 / 528 -> 178 / 1001 / 1083, div-3d-1d
    // 425 / 593 / 224 -> 423 / 1144 / 749. The bars sit above the old pools where they grew.
    // div-reduce-times stays the B37-only skill it was before Phase 9 (48 / 1336 / 801).
    const bars: Record<string, readonly [number, number, number]> = {
      'times-more-vs-times': [900, 800, 1050],
      'expr-choose-sign': [150, 950, 1650],
      'mul-3d-1d': [170, 900, 1000],
      'div-3d-1d': [400, 1050, 680],
    };
    for (const [skillId, want] of Object.entries(bars))
      for (const tier of [1, 2, 3] as const)
        expect(
          countSkill(skillId, tier, POOL_OPTS).distinct,
          `${skillId} t${tier}`,
        ).toBeGreaterThanOrEqual(want[tier - 1] as number);
  }, 60_000);
  it('phase 05: the four new length forms widen their pools', () => {
    // Phase 5 adds one form per skill (unit-expr, choose-drawing,
    // mixed-units, from-perimeter). Each bar sits between the pre-Phase-5
    // measured pool and the post-Phase-5 one, so a regression that drops a
    // form fails loudly. Measured with POOL_OPTS (2000 draws): add-sub t2
    // 1846 / t3 1689; ruler t2 741 -> 1007, t3 1419 -> 1620; perim-rect
    // t2/t3 189 -> 225; area-square t3 14 -> 23. R295 (B1) shrank the ruler
    // pools on purpose — only realistic (object, length) pairs remain — so
    // the ruler bars were re-pinned below the new measured pools (t2 309,
    // t3 801) in the same PR.
    // R301: the sub pool shrank when the cut was capped at 3/4 of the
    // original (realism over pool, R295 precedent) — measured 1527.
    // R302: the add pool shrank when the joined piece got a 1/5 floor and
    // the joined length had to fit the object (same precedent) — measured
    // 1453 (t3 1519, bar unchanged).
    expect(countSkill('meas-len-add-sub', 2, POOL_OPTS).distinct).toBeGreaterThanOrEqual(1400);
    expect(countSkill('meas-len-add-sub', 3, POOL_OPTS).distinct).toBeGreaterThanOrEqual(1400);
    expect(countSkill('meas-ruler-read', 2, POOL_OPTS).distinct).toBeGreaterThanOrEqual(280);
    expect(countSkill('meas-ruler-read', 3, POOL_OPTS).distinct).toBeGreaterThanOrEqual(720);
    expect(countSkill('meas-perimeter-rect', 2, POOL_OPTS).distinct).toBeGreaterThanOrEqual(200);
    expect(countSkill('meas-perimeter-rect', 3, POOL_OPTS).distinct).toBeGreaterThanOrEqual(200);
    expect(countSkill('meas-area-square', 3, POOL_OPTS).distinct).toBeGreaterThanOrEqual(20);
  });
  it('phase 03: fresh draw — 0 in-run repeats for every lesson (10 replays)', () => {
    // The T1 target: a run never repeats an item inside itself. Before the
    // Phase 3 dedupe fix in drawFreshItem this was 35 (pool-exhaustion
    // fallbacks in B16/B17/B23/B32/B36/B47/B56 returning an item already
    // shown this run); the merged seen list is now de-duplicated newest-last.
    for (const lesson of ALL_LESSONS) {
      const runs = simulateLessonRuns(lesson.n, LESSON_REPLAYS, { freshDraw: true });
      expect(
        sum(runs, (r) => r.inRunRepeats),
        `B${lesson.n} in-run repeats`,
      ).toBe(0);
    }
  });

  it('phase 03: fresh draw — replaying daily on the same day is a new set', () => {
    const stats = syntheticDailyStats(
      SKILL_CATALOG.filter((s) => s.family !== 'english').map((s) => s.id),
      START_DAY,
    );
    const [first, second] = simulateDailyReplay(stats, { startDay: START_DAY });
    expect(first?.items.length).toBeGreaterThan(0);
    expect(second?.inRunRepeats).toBe(0);
    expect(second?.seenInPreviousRuns).toBe(0);
  });

  it('t4 re-measure (R188): table-question forms clear the table lessons', () => {
    // The lesson sim models one correct answer per played key (box +1, cap 5,
    // mirroring applyAttempt for a clean first-try correct). Measured
    // 2026-11-30, 10 replays, fresh draw ON; numbers live in
    // reports/repeat-after-table-forms.json. A table fact now shows in
    // several forms (signature key|form, R188), so a replayed fact is a new
    // question unless the same fact shows the same form twice in the window.
    const pct = (lesson: number, boxAdvance: boolean): number => {
      const runs = simulateLessonRuns(lesson, 10, { freshDraw: true, boxAdvance });
      const items = runs.reduce((a, r) => a + r.items.length, 0);
      const seen = runs.reduce((a, r) => a + r.seenInPreviousRuns, 0);
      return items === 0 ? 0 : seen / items;
    };
    // R188 target: the table lessons under 10%. They were at zero with 6-item
    // runs; Q41 (10-item lesson runs, 100 items over 10 replays) re-measured
    // them 2026-12-08 (after M7, #205): B4 0, B5 6, B6 4, B9 5, B10 2, B11 6, B12 6
    // per 100.
    // These ceilings may only fall (the no-repeat-from-last-run plan).
    const tableCeil: Readonly<Record<number, number>> = {
      4: 0,
      5: 6 / 100,
      6: 4 / 100,
      9: 5 / 100,
      10: 2 / 100,
      11: 6 / 100,
      12: 6 / 100,
    };
    for (const [n, ceil] of Object.entries(tableCeil))
      expect(pct(Number(n), true), `B${n}`).toBeLessThanOrEqual(ceil);
    // Forms alone (no box advance) cut the table lessons by about a third.
    // Toán P8: B4 drops 0.633 → 0.583 — table-facts-compare joins its keys.
    // M1 (R315, phương án b): B4 35/60 → 37/60 — the new pattern-skip-count
    // story form adds one pickForm draw, reshuffling the shared run rng; the
    // skill's own pool grew 224/296/149 → 448/595/447 per tier, B5 and the
    // box-advance lessons are unchanged. The ceiling may only fall from here.
    expect(pct(4, false)).toBeLessThanOrEqual(37 / 60);
    // B5 measured 24/60 after M1 (was 25/60) — one fewer repeat, the same
    // reshuffle in the good direction. Same ceiling form as M0's T20.
    expect(pct(5, false)).toBeLessThanOrEqual(25 / 60);
    for (const n of [14, 17, 32, 56, 78]) expect(pct(n, true), `B${n}`).toBe(0);
    // Q41 re-measure (10-item runs): B47 12/100 and B69 2/100 (both 0 with
    // 6-item runs).
    expect(pct(47, true)).toBeLessThanOrEqual(12 / 100);
    expect(pct(69, true)).toBeLessThanOrEqual(2 / 100);
    const over2 = [4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 32, 41, 44, 47, 52, 56, 68, 69, 78];
    // R251: B32 drops out (0.000 with forms off) — the convert split form
    // (+3 prompts per direction) grew the ml pool past the repeat bar.
    // Phase 5: B44 drops out too (0.000) — the four new length forms widen
    // the pool B44 draws through B35's mixOf(30). Toán P6: B69 drops out
    // (0.000) — the end-after / start-before forms and time-unit-convert widen
    // the time pools it draws through mixOf(66).
    // Toán P9: B78 drops out (0.000) — expr-choose-sign joins it and the
    // missing-digit forms widen the mul/div pools it draws through its mixOf.
    // Q41 re-measure (10-item runs): 20 lessons above 2% without box advance
    // (was 16 with 6-item runs) — only B78 stays at 0; B44 is at 3/100.
    expect(over2.filter((n) => pct(n, false) > 0.02).length).toBeLessThanOrEqual(20);
    // With forms + box advance: was 3 (B16, B52, B68) with 6-item runs; 10-item
    // runs add B5, B6, B9, B11, B12 and B47, so 9.
    expect(over2.filter((n) => pct(n, true) > 0.02).length).toBeLessThanOrEqual(9);
    expect(pct(8, true)).toBe(0);
    expect(pct(41, true)).toBe(0);
    // B16/B52/B68 have no table facts, so forms cannot move them: same as
    // the tie-break numbers. Math P10: geo-collinear joins B16, its pool is
    // 2000/2000 distinct, so B16 drops from 0.300 to 0.117 (measured 2026-12-03).
    // B52 drops 0.2 → 0.033 in Phase 5: the new from-perimeter form for
    // meas-area-square widens its pool.
    // Q41 re-measure (10-item runs, 100 items): B16 25, B52 20, B68 22 per 100
    // (6-item ceilings were 7/60, 2/60, 3/60).
    expect(pct(16, true)).toBeLessThanOrEqual(25 / 100);
    expect(pct(52, true)).toBeLessThanOrEqual(20 / 100);
    expect(pct(68, true)).toBeLessThanOrEqual(22 / 100);
  });
});

/**
 * 3B repeat rows (expansion Phase 3B): Table A is built from the
 * non-English catalog and itemForSkill has no English branch, so the three
 * 3B kinds get their own measured rows here instead of a literal Table A
 * row. Each row draws a (skill, unit) pair from the live stage map, so the
 * pool follows the map, and the signature is the child-visible content
 * (choices sorted — the shuffle order is not content). Tier 2 is the full
 * form (3 choices where the kind has them). Measured 2026-12-01 with the
 * report params (2000 draws): listen 1484, read 93, initial-sound 2000.
 * R271 cut the read ceiling to 55 (the No-rule: only the 4 exclusive
 * questions — 2 colour, 1 place, 1 count — still produce a "No", so the
 * false-No forms are gone by design; 12 texts x 2 questions give 24 Wh
 * forms + 31 yes-no forms). The read threshold below keeps a margin under
 * that new ceiling; the other thresholds keep a margin under the 2026-12-01
 * numbers.
 */
describe('3B repeat rows', () => {
  function pairsFor(
    kind: EnglishItemKind,
  ): readonly { skillId: EnglishSkillId; unit: EnglishUnit }[] {
    const out: { skillId: EnglishSkillId; unit: EnglishUnit }[] = [];
    for (const book of ['cec', 'look'] as const satisfies readonly EnglishBookId[]) {
      for (let stage = 1; stage <= 52; stage++) {
        for (const skillId of newKindStageSkills(book, stage)) {
          if (!kindsForSkill(skillId).includes(kind)) continue;
          out.push({
            skillId,
            unit: book === 'cec' ? unitForStage(stage) : lookUnitForStage(stage),
          });
        }
      }
    }
    return out;
  }

  function signature(item: ReturnType<typeof generateItem>): string {
    switch (item.kind) {
      case 'listen-choose-sentence':
        return `${item.sentence}|${[...item.choices].sort().join(',')}`;
      case 'read-and-answer':
        return `${item.text.join(' / ')}|${item.question}|${[...item.choices].sort().join(',')}`;
      case 'same-initial-sound':
        return `${item.sound}|${item.choices
          .map((c) => c.word)
          .sort()
          .join(',')}`;
      default:
        throw new Error(`3B repeat row: unexpected kind ${item.kind}`);
    }
  }

  it.each([
    ['listen-choose-sentence', 1000],
    ['read-and-answer', 50],
    ['same-initial-sound', 1500],
  ] as const)('%s clears its distinct-items bar', (kind, minDistinct) => {
    const pairs = pairsFor(kind);
    expect(pairs.length).toBeGreaterThan(0);
    const count = countSignatures((rng) => {
      const pair = pick(rng, pairs);
      return signature(generateItem(pair.skillId, kind, 2, pair.unit, rng));
    }, POOL_OPTS);
    expect(count.distinct).toBeGreaterThanOrEqual(minDistinct);
  });
});

/**
 * LOOK workbook repeat rows: the workbook kinds draw from their own banks, not a stage map, so
 * each row generates from its workbook skill directly. The signature is what the child sees: the
 * pictures and the sentence. Measured 2026-12-05 with the report params (2000 draws): true-false
 * 1078 at stage 21, where it knows every object; the bar keeps a margin under it.
 */
const MIN_TRUE_FALSE_DISTINCT = 650;
/** true-false at stage 2, the first stage that plays it: it knows only the four U1 objects, so it
 * reaches 183 (measured 2026-12-05 the same way); the bar keeps a margin under it. */
const MIN_TRUE_FALSE_FIRST_DISTINCT = 150;
/**
 * number-pictures, measured 2026-12-04 the same way: stage 6 (the first stage with the words for
 * a story) reaches all 10 boards its one story allows (2 forms × 5 non-story shuffles); stage 21
 * reaches 205 of the 208 the whole set allows. The early-stage pool is small on purpose: stories
 * only use words already taught.
 */
const MIN_NUMBER_PICTURES_SHORT_DISTINCT = 10;
const MIN_NUMBER_PICTURES_DISTINCT = 195;
/**
 * Spelling, sentence match and picture fill, measured 2026-12-04 the same way (signature: the word
 * and its extra letter; the sentences in board order; the sentence and its options). Spelling:
 * stage 2 233, stage 9 502, stage 11 92 (CVC words only, 7 of them taught by then). Sentence
 * match, always 3 pairs, re-measured the same day: stage 2 96 (every board its 6 sentences allow,
 * pen and crayon never together), stage 21 1997. Picture fill on the U2 toys bank, tier 2: 360.
 */
const MIN_SPELL_FIRST_DISTINCT = 210;
const MIN_SPELL_DISTINCT = 450;
const MIN_SPELL_CVC_DISTINCT = 85;
const MIN_SENTENCE_MATCH_FIRST_DISTINCT = 86;
const MIN_SENTENCE_MATCH_DISTINCT = 1700;
const MIN_PICTURE_FILL_DISTINCT = 320;
/**
 * Word search and sentence building, measured 2026-12-04 the same way (signature: the grid and its
 * form; the sentence and its form). Word search: every one of the 2000 draws is a new grid on
 * stage 4 and on stage 19. Sentence building: stage 2 12 (every item its 6 sentences allow, two
 * forms each), stage 21 78 (all 39 sentences in both forms, 2026-12-05: 4 unclear ones dropped).
 */
const MIN_WORD_SEARCH_DISTINCT = 1900;
/**
 * Place-sticker (signature: the command and both shown orders): stage 2 has 6 scenes × 36
 * orders; stage 21 has 42 scenes. Bars keep a margin under the reachable distinct count.
 */
const MIN_PLACE_STICKER_FIRST_DISTINCT = 190;
const MIN_PLACE_STICKER_DISTINCT = 850;
/**
 * Color-by-text (signature: the sentence and both shown orders): stage 2 has 6 scenes × 36
 * orders; stage 21 has 48 scenes. Bars keep a margin under the reachable distinct count.
 */
const MIN_COLOR_BY_TEXT_FIRST_DISTINCT = 190;
const MIN_COLOR_BY_TEXT_DISTINCT = 900;
/**
 * Value-check (signature: the prompt and the shown order): stage 2 has 3 scenes × 6 orders;
 * stage 21 has 34 scenes. Bars keep a margin under the reachable distinct count.
 */
/**
 * Case-pair (signature: the prompt and the shown order): review 1 has 7 letters, review 3
 * has 15, each with many distractor sets and orders. Bars keep a margin under reachable.
 */
const MIN_CASE_PAIR_FIRST_DISTINCT = 120;
const MIN_CASE_PAIR_DISTINCT = 300;
const MIN_SENTENCE_BUILDER_FIRST_DISTINCT = 12;
const MIN_SENTENCE_BUILDER_DISTINCT = 76;

describe('LOOK workbook repeat rows', () => {
  it('true-false clears its distinct-items bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [2, MIN_TRUE_FALSE_FIRST_DISTINCT],
      [21, MIN_TRUE_FALSE_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-true-false', 'true-false', 1, unit, rng);
        if (item.kind !== 'true-false') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.pictures.join('')}|${item.sentence}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('number-pictures clears its distinct-boards bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [6, MIN_NUMBER_PICTURES_SHORT_DISTINCT],
      [21, MIN_NUMBER_PICTURES_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-picture-order', 'number-pictures', 1, unit, rng);
        if (item.kind !== 'number-pictures') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.pictures.join('')}|${item.lines.join(' ')}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('spelling clears its distinct-words bar, before lesson 7 and on CVC words after it', () => {
    for (const [stage, bar] of [
      [2, MIN_SPELL_FIRST_DISTINCT],
      [9, MIN_SPELL_DISTINCT],
      [11, MIN_SPELL_CVC_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-spell', 'order-words', 1, unit, rng);
        if (item.kind !== 'order-words') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.words.join('')}+${item.extraTiles?.join('') ?? ''}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('sentence match clears its distinct-boards bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [2, MIN_SENTENCE_MATCH_FIRST_DISTINCT],
      [21, MIN_SENTENCE_MATCH_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-sentence-match', 'match-pairs', 1, unit, rng);
        if (item.kind !== 'match-pairs') throw new Error(`unexpected kind ${item.kind}`);
        return item.pairs.map((p) => p.word).join('|');
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('picture fill clears its distinct-items bar on a toy-unit pattern skill', () => {
    const unit = lookWbUnitForStage(3);
    const count = countSignatures((rng) => {
      const item = generateItem('en-look-u2-pattern', 'fill-pattern', 2, unit, rng, {
        pictureFill: true,
      });
      if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
      return `${item.sentence.join(' ')}|${item.options.join(',')}`;
    }, POOL_OPTS);
    expect(count.distinct).toBeGreaterThanOrEqual(MIN_PICTURE_FILL_DISTINCT);
  });

  it('word search clears its distinct-grids bar on its first review and its last', () => {
    for (const stage of [4, 19]) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-word-search', 'word-search', 1, unit, rng);
        if (item.kind !== 'word-search') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.rows.join('')}|${item.showWords}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(MIN_WORD_SEARCH_DISTINCT);
    }
  }, 60_000);

  it('place-sticker clears its distinct-items bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [2, MIN_PLACE_STICKER_FIRST_DISTINCT],
      [21, MIN_PLACE_STICKER_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-place-sticker', 'place-sticker', 1, unit, rng);
        if (item.kind !== 'place-sticker') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.instruction}|${item.stickers.map((s) => s.word).join(',')}|${item.places
          .map((place) => place.phrase)
          .join(',')}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('color-by-text clears its distinct-items bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [2, MIN_COLOR_BY_TEXT_FIRST_DISTINCT],
      [21, MIN_COLOR_BY_TEXT_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-color-by-text', 'color-by-text', 1, unit, rng);
        if (item.kind !== 'color-by-text') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.sentence}|${item.colors.map((c) => c.word).join(',')}|${item.objects
          .map((o) => o.word)
          .join(',')}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

    for (const [stage, bar] of [
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        return `${item.prompt}|${item.options.map((o) => o.word).join(',')}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('case-pair clears its distinct-items bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [4, MIN_CASE_PAIR_FIRST_DISTINCT],
      [10, MIN_CASE_PAIR_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-case-pair', 'case-pair', 1, unit, rng);
        if (item.kind !== 'case-pair') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.prompt}|${item.choices.join('')}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });

  it('sentence building clears its distinct-items bar, at its first stage and its last', () => {
    for (const [stage, bar] of [
      [2, MIN_SENTENCE_BUILDER_FIRST_DISTINCT],
      [21, MIN_SENTENCE_BUILDER_DISTINCT],
    ] as const) {
      const unit = lookWbUnitForStage(stage);
      const count = countSignatures((rng) => {
        const item = generateItem('en-lwb-sentence-builder', 'sentence-builder', 1, unit, rng);
        if (item.kind !== 'sentence-builder') throw new Error(`unexpected kind ${item.kind}`);
        return `${item.cards.join(' ')}|${item.showPicture}`;
      }, POOL_OPTS);
      expect(count.distinct, `stage ${stage}`).toBeGreaterThanOrEqual(bar);
    }
  });
});

describe('repeat baseline report', () => {
  const runReport = process.env.REPEAT_REPORT === '1';
  // Four meter builds at ~45 s each on this machine: the test declares its
  // own timeout (it is skipped unless REPEAT_REPORT=1, never in CI).
  (runReport ? it : it.skip)(
    'writes repeat-after.json (REPEAT_REPORT=1)',
    () => {
      const t0 = Date.now();
      const first = buildBaseline();
      const firstMs = Date.now() - t0;
      console.log(`repeat baseline: one build ${firstMs}ms`);
      // Pools widened in Phases 5–8, so one build takes longer than at Phase 1.
      // R209.1: the build itself now takes ~80 s on main (79 768 ms measured
      // 2026-11-30), so the budget is 120 s — the meter measures repeats,
      // not build speed.
      expect(firstMs).toBeLessThan(120000);
      const second = buildBaseline();
      expect(second.md).toBe(first.md);
      expect(second.json).toBe(first.json);
      const data = JSON.parse(first.json) as { tableA: SkillRow[] };
      const byId = Object.fromEntries(data.tableA.map((r) => [r.skill, r]));
      // Pool sizes moved since Phase 1: mul-tens-mental T1 widened to 30 in
      // Phase 7, meas-len-choose-unit T1 to 230 in Phase 6.
      expect(byId['mul-tens-mental']?.t1.distinct).toBe(30);
      expect(byId['meas-len-choose-unit']?.t1.distinct).toBeGreaterThanOrEqual(230);
      // The Phase 1 baseline files stay frozen as the historical reference —
      // do NOT rewrite repeat-baseline.md/.json (pools widened since Phase 1,
      // so a rewrite would destroy the before numbers). Only the after file
      // is written, measured with fresh draw on every path, garden included.
      const after = buildBaseline({ freshDraw: true, includeGarden: true });
      const after2 = buildBaseline({ freshDraw: true, includeGarden: true });
      expect(after2.md).toBe(after.md);
      expect(after2.json).toBe(after.json);
      const afterData = JSON.parse(after.json) as {
        tableB: RunRow[];
        tableC: RunRow;
        tableD: RunRow[];
        topRepeaters: { signature: string; count: number }[];
      };
      console.log(
        `repeat after: worst lesson ${afterData.tableB[0]?.name} seen ${(afterData.tableB[0]?.seenPct ?? 0) * 100}% in-run ${afterData.tableB[0]?.inRun}, daily seen ${(afterData.tableC.seenPct * 100).toFixed(1)}%, levels ${afterData.tableD.map((r) => `${r.name} ${r.seenPrev}/${r.items}`).join(', ')}, top repeater ${afterData.topRepeaters[0]?.signature} x${afterData.topRepeaters[0]?.count}`,
      );
      const dir = join(
        process.cwd(),
        process.env.REPEAT_REPORT_DIR ?? 'plans/261127-1620-question-variety-anti-repeat/reports',
      );
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'repeat-after.json'), `${after.json}\n`);
    },
    300000,
  );
});

describe('last-run overlap report', () => {
  it.runIf(process.env.REPEAT_REPORT === '1')(
    'writes last-run-overlap-before.md and .json (REPEAT_REPORT=1)',
    () => {
      const sha = execSync('git rev-parse HEAD').toString().trim();
      const report = buildLastRunOverlapReport(sha);
      const dir = join(
        process.cwd(),
        process.env.REPEAT_REPORT_DIR ?? 'plans/261207-2230-no-repeat-from-last-run/reports',
      );
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'last-run-overlap-before.md'), report.md);
      writeFileSync(join(dir, 'last-run-overlap-before.json'), `${report.json}\n`);
    },
    600000,
  );
});
