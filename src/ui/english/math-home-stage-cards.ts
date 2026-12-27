// The maths stages on the page of the grade-1 child: a card for every stage that is ready, in the
// blocks of the stage plan. Pure, in the shapes of the English cards beside them. When a stage is
// open is the level's own rule (`stagePrereq`).
import { grade1StageReady } from '../../grade1/grade1-readiness';
import { blockOfStage, GRADE1_BLOCKS } from '../../grade1/grade1-stages';
import { grade1BlockName, grade1StageName } from '../../grade1/grade1-words';
import { GRADE1_MATHS_LEVEL } from '../../learning/grade1-maths-access';
import { homeLevel } from '../../levels/shared/home-levels';
import { nextStage, type StageProgress } from '../../levels/shared/level-stages';
import { groupStages } from '../../levels/shared/stage-blocks';
import { stageProgressFor } from '../../levels/shared/stage-progress-for';
import type { LearnerKind } from '../../store/save-schema';
import { type EnglishHomeBlock, stageCard } from './english-home-stage-cards';

/** The stage the page points at. The plan has stages still being written: never one of those. */
function nextReadyStage(progress: StageProgress): number {
  const next = nextStage(progress);
  return grade1StageReady(next) ? next : progress.stages;
}

/** The blocks with a stage to play, for a child who may play them. */
export function mathHomeBlocks(
  learner: LearnerKind,
  stageStars: readonly number[],
): EnglishHomeBlock[] {
  const level = homeLevel(GRADE1_MATHS_LEVEL);
  if (!level?.allowed(learner)) return [];
  const progress = stageProgressFor(level.definition, { [GRADE1_MATHS_LEVEL]: { stageStars } });
  const next = nextReadyStage(progress);
  const cards = Array.from({ length: progress.stages }, (_, index) => index + 1)
    .filter((stage) => grade1StageReady(stage))
    .map((stage) => stageCard(progress, stage, grade1StageName(stage), next));
  const starts = GRADE1_BLOCKS.map((block) => block.from);
  return groupStages(progress.stages, starts, progress)
    .map((block) => ({
      ...block,
      open: next >= block.from && next <= block.to,
      cards: cards.filter(({ stage }) => stage >= block.from && stage <= block.to),
    }))
    .filter((block) => block.cards.length > 0);
}

export function mathBlockName({ from }: EnglishHomeBlock): string {
  const row = blockOfStage(from);
  return row ? grade1BlockName(row.block) : '';
}
