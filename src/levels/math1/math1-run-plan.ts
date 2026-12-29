// The questions of one run of a grade-1 stage: its skills take turns, the weakest first, each at
// the step the child has reached in it. Sums to know by heart are chosen one by one (next-sum.ts).
import { type Grade1Item, sumAsked } from '../../grade1/grade1-item';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { missedSums } from '../../learning/asked-sums';
import { type FactKey, skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { randInt } from '../../learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../learning/skill-tiers';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import type { LevelLearning } from '../shared/level-types';
import { levelSkillItem, type ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import { nextSum } from './next-sum';

type Stats = Readonly<Record<FactKey, FactStat | undefined>>;

/** Draws for a question that is not too much like the ones before it in the run. */
const OTHER_TRIES = 200;

/** Draws for a question about something whose turn has come: forty measured as even as two hundred. */
const TURN_TRIES = 40;

/** The skill of every round: never played first, then by Leitner box, ties in the stage's order. */
export function stageSkills(skills: readonly string[], stats: Stats, rounds: number): string[] {
  const box = (id: string): number => stats[skillKey(id)]?.box ?? 0;
  const ranked = [...skills].sort((a, b) => box(a) - box(b));
  return Array.from({ length: rounds }, (_, i) => ranked[i % ranked.length] as string);
}

/** A child who has moved up since the last run still sees the same "3 + 4 = ?". */
const STEPS: readonly SkillTier[] = [1, 2, 3];

/**
 * The fingerprints this question would have worn in the run before: at any tier, and
 * with its number chosen instead of typed, or typed instead of chosen. Choosing 5 and
 * typing 5 are the same question to the child who met it last run.
 */
function printsBefore(item: PracticeItem): number[] {
  const step = item.steps.length === 1 ? item.steps[0] : undefined;
  const swapped =
    step?.kind === 'number'
      ? [
          {
            kind: 'choice' as const,
            prompt: step.prompt,
            options: [
              {
                id: String(step.answer),
                label: { key: 'n', params: { n: step.answer } },
                correct: true,
              },
              { id: 'x', label: { key: 'n', params: { n: step.answer + 1 } }, correct: false },
              { id: 'y', label: { key: 'n', params: { n: step.answer + 2 } }, correct: false },
            ],
          },
        ]
      : step?.kind === 'choice' && step.options.find((option) => option.correct)?.label.key === 'n'
        ? [
            {
              kind: 'number' as const,
              prompt: step.prompt,
              answer: Number(step.options.find((option) => option.correct)?.label.params?.n),
            },
          ]
        : null;
  return STEPS.flatMap((tier) => [
    itemFingerprint({ ...item, tier }),
    ...(swapped ? [itemFingerprint({ ...item, tier, steps: swapped })] : []),
  ]);
}

/** Sums of one run that went wrong before, beside the one with a zero; never two of them in a row. */
const MOST_AGAIN = 3;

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
  const skills = GRADE1_STAGES.find((row) => row.stage === stage)?.skills;
  if (!skills?.length) throw new Error(`grade-1 maths: stage ${stage} has no questions`);
  return planStageRun(learning, rounds, skills);
}

/** One run of a stage of a grade-1 subject, from the skills the stage asks. */
export function planStageRun(
  learning: LevelLearning,
  rounds: number,
  skills: readonly string[],
  drawOwn?: (skillId: string, tier: SkillTier) => PracticeItem,
): ReasoningRoundPlan[] {
  const stats = learning.stats();
  const shown = new Set<number>();
  const answers: string[] = [];
  const sums = new Set<string | undefined>();
  const numbers = new Set<string>();
  let rareMet = false;
  const turns: (readonly string[])[] = [];
  /** Nought for what this run has not asked about yet; more with every turn it had, most right after one. */
  const hadTurns = (other: PracticeItem): number =>
    ((other as Grade1Item).asks ?? []).reduce(
      (sum, one) =>
        sum +
        2 * turns.filter((had) => had.includes(one)).length +
        (turns.at(-1)?.includes(one) ? 3 : 0),
      0,
    );
  const previous = learning.lastRun?.previous ?? [];
  const missedBefore = new Set<number>();
  let rareRound = -1;
  const skillRounds = stageSkills(skills, stats, rounds);
  return skillRounds.map((skillId, round) => {
    const factKey = skillKey(skillId);
    const tier = skillTierOf(stats[factKey]);
    const draw = () =>
      drawOwn?.(skillId, tier) ??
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
    const askedBefore = (other: PracticeItem): boolean =>
      printsBefore(other).some((print) => previous.includes(print));
    let item = draw();
    if (sumAsked(item) === undefined) {
      const tooAlike = (other: PracticeItem): boolean => {
        const { numbers: seen, rare } = other as Grade1Item;
        return (
          tooMany(answerOf(other)) ||
          numbers.has(seen ?? '') ||
          (rare === true && rareMet) ||
          shown.has(itemFingerprint(other)) ||
          askedBefore(other)
        );
      };
      for (let i = 1; i < OTHER_TRIES && tooAlike(item); i++) item = draw();
      for (let i = 1; i < TURN_TRIES && hadTurns(item) > 0; i++) {
        const other = draw();
        if (hadTurns(other) < hadTurns(item) && !tooAlike(other)) item = other;
      }
      const { numbers: shows, rare, asks } = item as Grade1Item;
      if (asks) turns.push(asks);
      if (shows) numbers.add(shows);
      rareMet ||= rare === true;
    } else {
      if (rareRound < 0) {
        // The one rare sum stands in a round of its own skill, so a stage
        // that mixes sum skills with others still deals exactly one.
        const own = skillRounds
          .map((id, i) => (id === skillId && i >= round ? i : -1))
          .filter((i) => i >= 0);
        rareRound = own[randInt(learning.rng, 0, own.length - 1)] as number;
      }
      const rare = round === rareRound;
      const unwanted = (other: PracticeItem, rareMatters = true): boolean =>
        (rareMatters && Boolean((other as Grade1Item).rare) !== rare) ||
        sums.has(sumAsked(other)) ||
        numbers.has((other as Grade1Item).numbers ?? '') ||
        shown.has(itemFingerprint(other)) ||
        askedBefore(other) ||
        tooMany(answerOf(other));
      const deal = () => itemForSkill(skillId, learning.rng, tier);
      const again = round > 0 && missedBefore.size < MOST_AGAIN && !missedBefore.has(round - 1);
      item = nextSum(deal, stats[factKey], { again: rare || again, rare, unwanted });
      // A stage with no rare sum deals none, however often it is drawn for: then the
      // rare wish alone is dropped, and every other guard still holds for the draw
      // that is taken, instead of the last of two hundred unchecked draws.
      for (let i = 1; i < OTHER_TRIES && unwanted(item); i++) item = draw();
      for (let i = 1; i < OTHER_TRIES && unwanted(item, false); i++) item = draw();
      const sum = sumAsked(item);
      sums.add(sum);
      const shows = (item as Grade1Item).numbers;
      if (shows) numbers.add(shows);
      if (!rare && missedSums(stats[factKey]).some((missed) => missed === sum))
        missedBefore.add(round);
    }
    shown.add(itemFingerprint(item));
    answers.push(answerOf(item));
    return { skillId, tier, factKey, item };
  });
}
