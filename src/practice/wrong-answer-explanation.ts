// Wrong-answer explanations (R35): pure logic that picks the explanation for one wrong
// answer in the lesson/daily dialog. The UI calls this on a 'wrong' verdict; null means
// "no per-skill explanation — keep the generic sentence". The selector never states the
// answer: it only names the likely confusion, with the question's own numbers.
// Lanes 1–3 cover groups 1–10; the hint ladder is untouched (golden).
import type { SkillTier } from '../learning/skill-tiers';
import {
  isStepAnswerCorrect,
  playableSteps,
  type StepAnswer,
} from '../reasoning/reasoning-step-answers';
import type { ChoiceOption, Misconception, ReasoningStep } from '../reasoning/reasoning-types';
import type { PracticeItem } from './practice-scene';
import { ADD_SUB_BUG_EXPLAINERS } from './wrong-answer-add-sub-bug';
import { explainBySkill } from './wrong-answer-by-skill';
import { LENGTH_BUG_EXPLAINERS } from './wrong-answer-length';
import { resolveAnswer } from './wrong-answer-resolve';
import { explainSlip } from './wrong-answer-slips';
import type { WrongAnswerKey } from './wrong-answer-strings';
import { TABLE_FACT_EXPLAINERS } from './wrong-answer-table-facts';
import { TIMES_SIGNS_EXPLAINERS } from './wrong-answer-times-signs';

export interface WrongAnswerInput {
  readonly skillId: string;
  readonly tier: SkillTier;
  readonly item: PracticeItem;
  readonly stepIndex: number;
  readonly answer: StepAnswer;
  /**
   * 1 = first miss on this step, 2 = second miss. The same explanation is
   * shown for both (reviewer Q1, R38: explanation only — the hint button
   * leads to the answer, so the selector never states it).
   */
  readonly missNumber: number;
}

export interface WrongAnswerExplanation {
  readonly key: WrongAnswerKey;
  readonly params?: Record<string, string | number>;
}

/** What a matcher sees: the live step, plus the wrong answer already resolved. */
export interface WrongAnswerContext {
  readonly skillId: string;
  readonly tier: SkillTier;
  readonly item: PracticeItem;
  readonly step: ReasoningStep;
  /** Index into playableSteps(item) — which step the wrong answer belongs to. */
  readonly stepIndex: number;
  /** The chosen option for choice steps (undefined when the id did not match). */
  readonly option?: ChoiceOption;
  /** The wrong number for number steps (and for choice steps with a numeric label). */
  readonly wrongNumber?: number;
  /** The chosen option ids for multi steps (money-pick-notes). */
  readonly chosenIds?: readonly string[];
  readonly missNumber: number;
}

export type WrongAnswerMatcher = (ctx: WrongAnswerContext) => WrongAnswerExplanation | null;

/**
 * Bug explainer registry (boost, Phase 0): a later lane registers one explainer
 * per bug id (add/sub, length). The router checks the chosen option's bug first
 * and falls back to today's per-skill routing when the explainer is missing or
 * returns null — with no bug, the output is byte-equal to before.
 */
export type BugExplainer = (ctx: WrongAnswerContext) => WrongAnswerExplanation | null;

const bugExplainables = new Map<Misconception, BugExplainer>();

// Boost, Phase 1B: the length lane's explainers, merged at load. This import is
// data-only (wrong-answer-length imports no runtime value from this file), so
// the merge cannot run into the Map's TDZ.
for (const [bug, fn] of LENGTH_BUG_EXPLAINERS) bugExplainables.set(bug, fn);

// Boost, Phase 1A: the add/sub lane's explainers, merged the same way.
for (const [bug, fn] of ADD_SUB_BUG_EXPLAINERS) bugExplainables.set(bug, fn);
for (const [bug, fn] of TABLE_FACT_EXPLAINERS) bugExplainables.set(bug, fn);
for (const [bug, fn] of TIMES_SIGNS_EXPLAINERS) bugExplainables.set(bug, fn);

export function registerBugExplainer(bug: Misconception, fn: BugExplainer): void {
  bugExplainables.set(bug, fn);
}

/** Read a numeric story param (`{a, n, ...}`); undefined when absent or not a number. */
export function numParam(
  params: Readonly<Record<string, number | string>> | undefined,
  key: string,
): number | undefined {
  const value = params?.[key];
  return typeof value === 'number' ? value : undefined;
}

export function explainWrongAnswer(input: WrongAnswerInput): WrongAnswerExplanation | null {
  const step = playableSteps(input.item)[input.stepIndex];
  if (!step) return null;
  // Defensive: the UI only calls this on a wrong verdict, but a right answer must
  // never be "explained" (some trap values coincide with the answer on other forms).
  if (isStepAnswerCorrect(step, input.answer)) return null;
  const ctx: WrongAnswerContext = {
    skillId: input.skillId,
    tier: input.tier,
    item: input.item,
    step,
    stepIndex: input.stepIndex,
    missNumber: input.missNumber,
    ...resolveAnswer(step, input.answer),
  };
  // Boost (Phase 0): the chosen option's bug wins when a lane registered an
  // explainer for it; anything else falls through to today's routing.
  const bug = ctx.option?.misconception;
  if (bug) {
    const explain = bugExplainables.get(bug)?.(ctx);
    if (explain) return explain;
  }
  return explainBySkill(ctx) ?? explainSlip(ctx);
}
