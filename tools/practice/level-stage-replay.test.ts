// Playing a map stage again draws its skill items around the run right before
// it (the stage's last-run list): every level whose items draw fresh, every
// stage, played twice on the same draw stream with the first run's items kept
// out of `seen` — so nothing but the last-run list can make the runs differ.
import { describe, expect, it } from 'vitest';
import { forcedOverlap } from './last-run-overlap';
import { STAGE_LEVELS, simulateStageReplays } from './level-stage-replay-sim';
import { mathGroupOf, skillPool } from './math-skill-pool-groups';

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
