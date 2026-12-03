// A level with its own unlock rule (`stagePrereq`) can have every starless stage locked; then
// entering through the gate would start a locked stage. The gate asks here first and shows
// the level's hint instead; a stage asked for by the map is checked itself. Sequential levels
// never block: their next stage is what the child plays today, locked or not.
import { tl } from './level-host-strings';
import { nextStage, type StageLevels, stageStatus, stagesCompleted } from './level-stages';
import type { LevelDefinition } from './level-types';
import { stageProgressFor } from './stage-progress-for';

export function blockedEntryHint(
  definition: LevelDefinition,
  levels: StageLevels,
  requested?: number,
): string | null {
  if (!definition.stagePrereq) return null;
  const progress = stageProgressFor(definition, levels);
  const stage = requested ?? nextStage(progress);
  if (stageStatus(progress, stage) !== 'locked') return null;
  return definition.stageLockedHint?.(stage) ?? tl('comingSoon');
}

/**
 * The gate label's tail after its state: "Chặng n/m" for the stage the gate opens, the lock
 * hint when no stage is open, nothing for a one-stage level or when every stage is done.
 */
export function gateStageSuffix(definition: LevelDefinition, levels: StageLevels): string | null {
  if (definition.stages <= 1) return null;
  const progress = stageProgressFor(definition, levels);
  if (stagesCompleted(progress) >= definition.stages) return null;
  return (
    blockedEntryHint(definition, levels) ??
    tl('stageLine', { n: nextStage(progress), m: definition.stages })
  );
}
