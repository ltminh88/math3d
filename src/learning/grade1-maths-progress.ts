// The parent's grade-1 maths rows, one per block the child has met: how many of the block's
// open stages are passed, and how the last first tries across its skills went. Pure: the
// caller says which stages are open, so a star saved for a stage not yet open counts for
// nothing, and a block never met stays out of the list altogether.
import { GRADE1_BLOCKS, GRADE1_STAGES } from '../grade1/grade1-stages';
import type { FactStat } from './learning-types';

export interface Grade1MathsProgressRow {
  readonly block: number;
  /** Open stages of the block with at least one star. */
  readonly passed: number;
  /** Stages the block holds. */
  readonly stages: number;
  /** The last first tries across the block, absent when no mask was recorded. */
  readonly recent?: { readonly tried: number; readonly correct: number };
}

export interface Grade1MathsProgressInput {
  /** Stars by stage: stage 1 first. */
  readonly stageStars: readonly number[];
  readonly factStats: Readonly<Record<string, FactStat | undefined>>;
  /** Stages a child may play today. */
  readonly readyStages: readonly number[];
}

const RECENT_QUESTIONS = 10;

/**
 * The last first tries of a block: its skills newest first, each mask read from bit 0 (the
 * most recent) for at most `recentCount` bits, until ten questions are counted. A mask that
 * came with a save code is absent, so such a block has no line here at all.
 */
function recentOf(
  skills: readonly string[],
  factStats: Grade1MathsProgressInput['factStats'],
): Grade1MathsProgressRow['recent'] {
  const stats = skills
    .map((id) => factStats[`sk:${id}`])
    .filter((stat): stat is FactStat => stat !== undefined && stat.recent !== undefined)
    .sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  let tried = 0;
  let correct = 0;
  for (const stat of stats) {
    const recorded = Math.min(stat.recentCount ?? 0, RECENT_QUESTIONS);
    for (let bit = 0; bit < recorded && tried < RECENT_QUESTIONS; bit++) {
      tried++;
      if (((stat.recent ?? 0) >> bit) & 1) correct++;
    }
    if (tried >= RECENT_QUESTIONS) break;
  }
  return tried > 0 ? { tried, correct } : undefined;
}

/** One block of a subject, as the rows below read it. */
export interface ProgressBlock {
  readonly block: number;
  readonly stages: readonly number[];
  readonly skills: readonly string[];
}

/** The rows of one subject: a block the child has not met stays out altogether. */
export function progressRows(
  blocks: readonly ProgressBlock[],
  { stageStars, factStats, readyStages }: Grade1MathsProgressInput,
): Grade1MathsProgressRow[] {
  const ready = new Set(readyStages);
  const rows: Grade1MathsProgressRow[] = [];
  for (const { block, stages, skills } of blocks) {
    const met =
      stages.some((stage) => (stageStars[stage - 1] ?? 0) > 0) ||
      skills.some((id) => (factStats[`sk:${id}`]?.attempts ?? 0) > 0);
    if (!met) continue;
    const passed = stages.filter(
      (stage) => ready.has(stage) && (stageStars[stage - 1] ?? 0) >= 1,
    ).length;
    const recent = recentOf(skills, factStats);
    rows.push({ block, passed, stages: stages.length, ...(recent ? { recent } : {}) });
  }
  return rows;
}

export function grade1MathsProgress(input: Grade1MathsProgressInput): Grade1MathsProgressRow[] {
  const blocks = GRADE1_BLOCKS.map(({ block, from, to }) => {
    const stages = GRADE1_STAGES.filter(({ stage }) => stage >= from && stage <= to);
    return {
      block,
      stages: stages.map(({ stage }) => stage),
      skills: stages.flatMap(({ skills: ids }) => ids),
    };
  });
  return progressRows(blocks, input);
}
