// The one place a level's StageProgress is built from saved progress: the map, the quest card,
// the English home, the gates and the run all read stage status through it, so a level's own
// unlock rule (`stagePrereq`) can never differ between screens.
import type { StageLevels, StageProgress } from './level-stages';
import type { LevelDefinition } from './level-types';

type StageDefinition = Pick<
  LevelDefinition,
  'stages' | 'legacyStages' | 'unlockStars' | 'stagePrereq'
> & { readonly id: string };

export function stageProgressFor(definition: StageDefinition, levels: StageLevels): StageProgress {
  const { stagePrereq } = definition;
  return {
    stages: definition.stages,
    stageStars: levels[definition.id]?.stageStars ?? [],
    legacyStages: definition.legacyStages,
    unlockStars: definition.unlockStars,
    ...(stagePrereq ? { prereqMet: (stage: number) => stagePrereq(stage, levels) } : {}),
  };
}
