// The maths stages on the page of the grade-1 child, and the Vietnamese
// stages beside them: one card builder, two stage plans.
import { grade1StageReady } from '../../grade1/grade1-readiness';
import { blockOfStage, GRADE1_BLOCKS } from '../../grade1/grade1-stages';
import { grade1BlockName, grade1StageName } from '../../grade1/grade1-words';
import { GRADE1_MATHS_LEVEL } from '../../learning/grade1-maths-access';
import { VIET1_LEVEL } from '../../learning/viet1-access';
import { VIET1_BLOCKS, vietBlockName, vietStageName } from '../../levels/viet1/viet1-stages';
import type { LearnerKind } from '../../store/save-schema';
import { vietStageReady } from '../../viet1/viet1-readiness';
import type { EnglishHomeBlock } from './english-home-stage-cards';
import { homeStageBlocks } from './home-stage-cards';

export function mathHomeBlocks(
  learner: LearnerKind,
  stageStars: readonly number[],
): EnglishHomeBlock[] {
  return homeStageBlocks(
    {
      levelId: GRADE1_MATHS_LEVEL,
      ready: grade1StageReady,
      blockStarts: GRADE1_BLOCKS.map((block) => block.from),
      stageName: grade1StageName,
    },
    learner,
    stageStars,
  );
}

export function mathBlockName({ from }: EnglishHomeBlock): string {
  const row = blockOfStage(from);
  return row ? grade1BlockName(row.block) : '';
}

export function vietHomeBlocks(
  learner: LearnerKind,
  stageStars: readonly number[],
): EnglishHomeBlock[] {
  return homeStageBlocks(
    {
      levelId: VIET1_LEVEL,
      ready: vietStageReady,
      blockStarts: VIET1_BLOCKS.map((block) => block.from),
      stageName: vietStageName,
    },
    learner,
    stageStars,
  );
}

export function vietBlockTitle({ from }: EnglishHomeBlock): string {
  const row = VIET1_BLOCKS.find((block) => block.from === from);
  return row ? vietBlockName(row.block) : '';
}
