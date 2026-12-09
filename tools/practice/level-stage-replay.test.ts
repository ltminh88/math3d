// Playing a map stage again draws its skill items around the run right before
// it (the stage's last-run list): every level whose items draw fresh, every
// stage, played twice on the same draw stream with the first run's items kept
// out of `seen` — so nothing but the last-run list can make the runs differ.
import { describe, expect, it } from 'vitest';
import { FLUENCY_ORDER } from '../../src/learning/curriculum-tables';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { planSession } from '../../src/learning/session-planner';
import type { LevelLearning } from '../../src/levels/shared/level-types';
import { itemSignature } from '../../src/practice/item-fingerprint';
import { forcedOverlap } from './last-run-overlap';
import { STAGE_LEVELS, simulateStageReplays, stageSkillStats } from './level-stage-replay-sim';
import { mathGroupOf, skillPool } from './math-skill-pool-groups';
import { REPEAT_SEED } from './repeat-metrics';

interface StagePair {
  readonly stage: number;
  readonly first: readonly string[];
  readonly second: readonly string[];
}

function playEachStageTwice(levelId: string, stages: number): StagePair[] {
  return Array.from({ length: stages }, (_, i) => {
    const [first, second] = simulateStageReplays(levelId, i + 1, 2, { sameStream: true });
    return { stage: i + 1, first: first?.items ?? [], second: second?.items ?? [] };
  });
}

/** Pool groups whose overlap with the first run goes past what their pool forces. */
function breaches({ stage, first, second }: StagePair): string[] {
  const before = new Set(first);
  const out: string[] = [];
  for (const group of new Set(second.map(mathGroupOf))) {
    const inGroup = (run: readonly string[]) => run.filter((s) => mathGroupOf(s) === group);
    const overlap = new Set(inGroup(second).filter((s) => before.has(s))).size;
    if (overlap === 0) continue;
    const forced = forcedOverlap(skillPool(group), inGroup(second).length, inGroup(first).length);
    if (overlap > forced) out.push(`stage ${stage} ${group}: ${overlap} > forced ${forced}`);
  }
  return out;
}

const LEVELS = Object.entries(STAGE_LEVELS).map(([id, l]) => [id, l.definition.stages] as const);

describe('a map stage played again avoids the run before it', () => {
  it.each(LEVELS)(
    '%s: each stage twice on one draw stream, overlap 0 where the pool holds both runs, else at most forced',
    (levelId, stages) => {
      const pairs = playEachStageTwice(levelId, stages);
      expect(pairs.some((p) => p.first.length > 0)).toBe(true);
      expect(pairs.map((p) => p.second.length)).toEqual(pairs.map((p) => p.first.length));
      expect(pairs.flatMap(breaches)).toEqual([]);
    },
    120_000,
  );
});

/** The stage's items from the plain planner, with no last run remembered at all. */
function directStageItems(levelId: string, stage: number): string[] {
  const level = STAGE_LEVELS[levelId];
  if (!level) throw new Error(`No stage replay for level ${levelId}`);
  const { definition } = level;
  const stats = stageSkillStats();
  const tables = [...definition.tables].sort(
    (a, b) => FLUENCY_ORDER.indexOf(a) - FLUENCY_ORDER.indexOf(b),
  );
  const rng = mulberry32(REPEAT_SEED);
  const learning: LevelLearning = {
    stats: () => stats,
    sessionNo: 1,
    rng,
    planSession: (pool, length) => planSession({ stats, pool, tables, sessionNo: 1, rng, length }),
    record: () => {},
  };
  return level.items(learning, definition, stage).map(itemSignature);
}

describe('the first replay of a stage draws exactly as the stage planner draws today', () => {
  it.each([
    ['garden', 5],
    ['valley', 5],
    ['workshop', 5],
  ] as const)(
    '%s: run 1 of the sim equals the plain stage plan (no last run remembered)',
    (levelId, stages) => {
      for (let stage = 1; stage <= stages; stage++) {
        const [first] = simulateStageReplays(levelId, stage, 1);
        expect(first?.items).toEqual(directStageItems(levelId, stage));
      }
    },
  );
});
