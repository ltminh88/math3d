// Learning core -> the original 3-choice quiz dialog. Fact selection comes from the Leitner
// session planner over the chosen table; options from the distractor classes (practice) or
// expression choice (bridge). The dialog, hints and rewards stay the original ones.
import { TABLES } from '../config/world-constants';
import { FLUENCY_ORDER } from '../learning/curriculum-tables';
import type { DistractorContext } from '../learning/distractor-classes';
import { pickDistractors, placeAnswer } from '../learning/distractor-picker';
import { expressionChoice } from '../learning/expression-choice';
import { type FactKey, mulKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import {
  BRIDGE_MAX_NEW_PER_SESSION,
  BRIDGE_SESSION_LENGTH,
  planSession,
} from '../learning/session-planner';
import { pickMiloQuestion } from './milo-bridge-pick';
import type { Question, QuizMode } from './question-types';
import { chooseWordProblemSkill, wordProblemDue } from './quiz-reasoning-slot';
import { buildWordProblemQuestion, WORD_PROBLEM_SKILLS } from './quiz-word-problem-question';
import {
  nearFactorDistractors,
  orientTableFact,
  pickTableForm,
  TABLE_GROUP_NOUN_COUNT,
  type TableQuestionForm,
} from './table-question-forms';
import { buildCompareSign, buildWhichFact } from './table-question-new-forms';

/** Facts drilled for a table filter (0 = all tables, the original 90 directed facts pooled). */
export function quizFactPool(table: number): { pool: FactKey[]; tables: number[] } {
  const tables = table ? [table] : FLUENCY_ORDER.filter((t) => TABLES.includes(t));
  const pool = new Set<FactKey>();
  for (const a of table ? [table] : TABLES) for (let b = 1; b <= 10; b++) pool.add(mulKey(a, b));
  return { pool: [...pool], tables };
}

export function buildQuizQuestion(key: FactKey, ctx: QuizQuestionContext, rng: Rng): Question {
  const [a, b] = orientTableFact(key, ctx.table, rng);
  const product = a * b;
  const review = (ctx.stat?.attempts ?? 0) > 0 && ctx.stat?.box === 1;
  if (ctx.mode === 'bridge') {
    const choice = expressionChoice(key, a, b, rng);
    const options = choice.expressions.map((e) => ({
      value: evaluate(e),
      label: e.replace(' x ', ' × '),
    }));
    return { id: `m${a}_${b}`, factKey: key, a, b, answer: product, options, review };
  }
  // Practice mode (R188): the same fact shows in several forms; the box gates
  // the hard forms and the fact's `seen` list keeps the just-shown form away.
  const box = ctx.stat?.box ?? 1;
  const form: TableQuestionForm = pickTableForm('mul', box, b, key, ctx.stat?.seen, rng, ctx.avoid);
  // The two new forms build their own answer + options.
  if (form === 'which-fact') {
    const built = buildWhichFact('mul', a, b, rng);
    return {
      id: `m${a}_${b}`,
      factKey: key,
      a,
      b,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: product,
    };
  }
  if (form === 'compare-sign') {
    const built = buildCompareSign(product, rng);
    return {
      id: `m${a}_${b}`,
      factKey: key,
      a,
      b,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: product,
      compareTo: built.compareTo,
    };
  }
  const errorBank = ctx.stat?.errs ?? [];
  let ask: number;
  let distractors: number[];
  let nounIndex: number | undefined;
  if (form === 'find-factor-a' || form === 'div-link') {
    ask = a;
    distractors = nearFactorDistractors(ask, b, rng);
  } else if (form === 'find-factor-b') {
    ask = b;
    distractors = nearFactorDistractors(ask, a, rng);
  } else if (form === 'count-on') {
    ask = product;
    distractors = [(b - 1) * a, (b + 1) * a];
  } else {
    ask = product;
    if (form === 'groups') nounIndex = randInt(rng, 0, TABLE_GROUP_NOUN_COUNT - 1);
    distractors = pickThreeChoiceDistractors(
      { factKey: key, a, b, answer: product, errorBank },
      rng,
    );
  }
  const { choices } = placeAnswer(ask, distractors, rng);
  const options = choices.map((value) => ({ value, label: String(value) }));
  return {
    id: `m${a}_${b}`,
    factKey: key,
    a,
    b,
    answer: ask,
    options,
    review,
    form,
    c: product,
    nounIndex,
  };
}

/**
 * Two distractors for a 3-choice question. pickDistractors keeps the answer off both extremes of
 * four options; dropping one of three uniformly would leave it in the middle 2/3 of the time, so
 * the drop is weighted to make smallest / middle / largest about equally likely.
 */
export function pickThreeChoiceDistractors(ctx: DistractorContext, rng: Rng): number[] {
  const three = pickDistractors(ctx, rng, 3);
  // A personal error (the child's own past wrong answer for this fact) is the
  // point of the error bank: never drop it when a non-personal distractor can
  // go instead. Falls back to the full set when all three are personal.
  const droppable = three.filter((n) => !ctx.errorBank.includes(n));
  const pool = droppable.length > 0 ? droppable : three;
  const below = pool.filter((n) => n < ctx.answer);
  const above = pool.filter((n) => n > ctx.answer);
  let drop: number;
  if (below.length === 0 || above.length === 0) drop = pick(rng, pool);
  else if (below.length === 1) drop = rng() < 2 / 3 ? (below[0] as number) : pick(rng, above);
  else drop = rng() < 2 / 3 ? (above[0] as number) : pick(rng, below);
  return three.filter((n) => n !== drop);
}

const evaluate = (expression: string): number => {
  const [x, op, y] = expression.split(' ');
  return op === '+' ? Number(x) + Number(y) : Number(x) * Number(y);
};

export interface QuizQuestionContext {
  mode: QuizMode;
  table: number;
  stat?: FactStat;
  /** Form fingerprints the previous run of this lesson / daily and this run showed (practice mode). */
  avoid?: readonly number[];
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
 * replanning when exhausted or the table changes. Every 5th question is a word problem once the
 * table is mastered (quiz-reasoning-slot.ts).
 */
export function createQuizPlanner(rng: Rng): QuizPlanner {
  let plan: FactKey[] = [];
  let planTable = -1;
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
      };
      if (planTable !== ctx.table || !plan.some((k) => k !== lastKey)) replan();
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
