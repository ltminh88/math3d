// The questions of one run of a grade-1 stage: its skills take turns, the weakest first, each at
// the step the child has reached in it.
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { type FactKey, skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { skillTierOf } from '../../learning/skill-tiers';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import type { LevelLearning } from '../shared/level-types';
import { levelSkillItem, type ReasoningRoundPlan } from '../shared/reasoning-round-slot';

type Stats = Readonly<Record<FactKey, FactStat | undefined>>;

/** Draws for a question whose answer is not the one of the last two. */
const OTHER_ANSWER_TRIES = 12;

/** The skill of every round: never played first, then by Leitner box, ties in the stage's order. */
export function stageSkills(skills: readonly string[], stats: Stats, rounds: number): string[] {
  const box = (id: string): number => stats[skillKey(id)]?.box ?? 0;
  const ranked = [...skills].sort((a, b) => box(a) - box(b));
  return Array.from({ length: rounds }, (_, i) => ranked[i % ranked.length] as string);
}

/** What the child has to give, so that two questions with the same answer can be told. */
export function answerOf(item: ReasoningItem): string {
  return playableSteps(item)
    .map((step) => {
      if (step.kind === 'number' || step.kind === 'verdict') return JSON.stringify(step.answer);
      if (step.kind === 'choice') return JSON.stringify(step.options.find((o) => o.correct)?.label);
      return JSON.stringify(step);
    })
    .join('|');
}

/** A child who has pressed "3" twice must not be right a third time by pressing it again. */
export function planGrade1Run(
  learning: LevelLearning,
  rounds: number,
  stage: number,
): ReasoningRoundPlan[] {
  const stats = learning.stats();
  const skills = GRADE1_STAGES.find((row) => row.stage === stage)?.skills;
  if (!skills?.length) throw new Error(`grade-1 maths: stage ${stage} has no questions`);
  const shown = new Set<number>();
  const answers: string[] = [];
  return stageSkills(skills, stats, rounds).map((skillId) => {
    const factKey = skillKey(skillId);
    const tier = skillTierOf(stats[factKey]);
    const draw = () =>
      levelSkillItem(
        skillId,
        learning.rng,
        tier,
        stats,
        new Set(shown),
        learning.lastRun?.previous,
      );
    const tooMany = (answer: string): boolean =>
      answers.length > 1 && answers.slice(-2).every((given) => given === answer);
    let item = draw();
    for (let i = 1; i < OTHER_ANSWER_TRIES && tooMany(answerOf(item)); i++) item = draw();
    shown.add(itemFingerprint(item));
    answers.push(answerOf(item));
    return { skillId, tier, factKey, item };
  });
}
