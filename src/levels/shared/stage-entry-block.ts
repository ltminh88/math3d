// A level with its own unlock rule (`stagePrereq`) can have every starless stage locked; then
// entering through the gate would start a locked stage. The gate asks here first and shows
// the level's hint instead. Sequential levels never block: their next stage is what the
// child plays today, locked or not.
import { nextStage, type StageLevels, stageStatus } from './level-stages';
import type { LevelDefinition } from './level-types';
import { stageProgressFor } from './stage-progress-for';

export function blockedEntryHint(definition: LevelDefinition, levels: StageLevels): string | null {
  if (!definition.stagePrereq) return null;
  const progress = stageProgressFor(definition, levels);
  const stage = nextStage(progress);
  if (stageStatus(progress, stage) !== 'locked') return null;
  return definition.stageLockedHint?.(stage) ?? null;
}
