// Learning core -> the original 3-choice quiz dialog. Fact selection comes from the Leitner
// session planner over the chosen table; options from the distractor classes (practice) or
// expression choice (bridge). The dialog, hints and rewards stay the original ones.
import { TABLES } from '../config/world-constants';
import { FLUENCY_ORDER } from '../learning/curriculum-tables';
import { type FactKey, mulKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import type { Rng } from '../learning/seeded-rng';
import {
  BRIDGE_MAX_NEW_PER_SESSION,
  BRIDGE_SESSION_LENGTH,
  planSession,
} from '../learning/session-planner';
import { pickMiloQuestion } from './milo-bridge-pick';
import type { Question, QuizMode } from './question-types';
import { buildQuizQuestion } from './quiz-question-builder';
import { chooseWordProblemSkill, wordProblemDue } from './quiz-reasoning-slot';
import { buildWordProblemQuestion, WORD_PROBLEM_SKILLS } from './quiz-word-problem-question';

export {
  buildQuizQuestion,
  pickThreeChoiceDistractors,
  type QuizQuestionContext,
} from './quiz-question-builder';

/** Facts drilled for a table filter (0 = all tables, the original 90 directed facts pooled). */
export function quizFactPool(table: number): { pool: FactKey[]; tables: number[] } {
  const tables = table ? [table] : FLUENCY_ORDER.filter((t) => TABLES.includes(t));
  const pool = new Set<FactKey>();
  for (const a of table ? [table] : TABLES) for (let b = 1; b <= 10; b++) pool.add(mulKey(a, b));
  return { pool: [...pool], tables };
}

export interface PlannerContext {
  mode: QuizMode;
  table: number;
  stats: Readonly<Record<FactKey, FactStat | undefined>>;
  sessionNo: number;
  /** Fingerprints the previous Milo run (bridge mode only). */
  avoid?: readonly number[];
  /** Fingerprints this Milo run showed (bridge mode only). */
  shown?: readonly number[];
}

export interface QuizPlanner {
  /** Next question; never the fact `lastKey` when another one is available. */
  next(ctx: PlannerContext, lastKey?: string): Question;
}

/**
 * Walks Leitner session plans (10 facts each; 6 for bridge runs, which ask six questions),
 * replanning when exhausted, the table changes, or the mode changes: one shared planner
 * serves the book and the bridge, so a plan started in one mode must not leak into the
 * other. Every 5th question is a word problem once the table is mastered
 * (quiz-reasoning-slot.ts).
 */
export function createQuizPlanner(rng: Rng): QuizPlanner {
  let plan: FactKey[] = [];
  let planTable = -1;
  let planMode: QuizMode | undefined;
  let asked = 0;
  return {
    next(ctx, lastKey = '') {
      asked += 1;
      if (wordProblemDue(asked, ctx.stats, quizFactPool(ctx.table).pool)) {
        const skill = chooseWordProblemSkill(ctx.stats, WORD_PROBLEM_SKILLS);
        return buildWordProblemQuestion(skill, ctx.table, ctx.stats, rng);
      }
      const replan = (): void => {
        const { pool, tables } = quizFactPool(ctx.table);
        // A 10-slot plan holds only three new facts, so a fresh table's bridge run repeats
        // each one twice. The bridge plan holds six new facts in six slots; practice
        // keeps the shared 10 / 3 plan.
        plan = planSession({
          stats: ctx.stats,
          pool,
          tables,
          sessionNo: ctx.sessionNo,
          rng,
          ...(ctx.mode === 'bridge'
            ? { length: BRIDGE_SESSION_LENGTH, maxNew: BRIDGE_MAX_NEW_PER_SESSION }
            : {}),
        });
        planTable = ctx.table;
        planMode = ctx.mode;
      };
      if (planMode !== ctx.mode || planTable !== ctx.table || !plan.some((k) => k !== lastKey))
        replan();
      const pool = quizFactPool(ctx.table).pool;
      const key = pickMiloQuestion(plan, lastKey, ctx.stats, ctx.avoid, ctx.shown ?? [], pool);
      return buildQuizQuestion(
        key,
        { mode: ctx.mode, table: ctx.table, stat: ctx.stats[key] },
        rng,
      );
    },
  };
}
