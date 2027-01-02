// The stages of a grade-1 subject on the child's page: a card for every
// stage that is ready, in the blocks of its stage plan. Pure, in the shapes
// of the English cards beside them. When a stage is open is the level's own
// rule (`stagePrereq`).
import { homeLevel } from '../../levels/shared/home-levels';
import { stageStatus } from '../../levels/shared/level-stages';
import { groupStages } from '../../levels/shared/stage-blocks';
import { stageProgressFor } from '../../levels/shared/stage-progress-for';
import type { LearnerKind } from '../../store/save-schema';
import { type EnglishHomeBlock, stageCard } from './english-home-stage-cards';

export interface HomeStagePlan {
  readonly levelId: string;
  readonly ready: (stage: number) => boolean;
  readonly blockStarts: readonly number[];
  readonly stageName: (stage: number) => string;
}

/** The blocks with a stage to play, for a child who may play them. */
export function homeStageBlocks(
  plan: HomeStagePlan,
  learner: LearnerKind,
  stageStars: readonly number[],
): EnglishHomeBlock[] {
  const level = homeLevel(plan.levelId);
  if (!level?.allowed(learner)) return [];
  const progress = stageProgressFor(level.definition, { [plan.levelId]: { stageStars } });
  const ready = Array.from({ length: progress.stages }, (_, index) => index + 1).filter((stage) =>
    plan.ready(stage),
  );
  // The page points at a stage the child can play: the first open one without a star, and when
  // every one of them has a star, the last one. A stage still to come never is the next one.
  const next = ready.find((stage) => stageStatus(progress, stage) === 'open') ?? ready.at(-1) ?? 1;
  const cards = ready.map((stage) => stageCard(progress, stage, plan.stageName(stage), next));
  return groupStages(progress.stages, plan.blockStarts, progress)
    .map((block) => ({
      ...block,
      open: next >= block.from && next <= block.to,
      cards: cards.filter(({ stage }) => stage >= block.from && stage <= block.to),
    }))
    .filter((block) => block.cards.length > 0);
}
