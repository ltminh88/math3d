// The gates the world builds, labels and lists on the map. The LOOK workbook gate stays out
// until a workbook unit is ready, so a half-built book never reaches a child.
import { LEVEL_GATES, type LevelGate } from '../../config/level-gate-config';
import { lookWbAnyStageReady, type ReadinessEnv } from '../look-wb/look-wb-readiness';

export function visibleLevelGates(env?: ReadinessEnv): readonly LevelGate[] {
  if (lookWbAnyStageReady(env)) return LEVEL_GATES;
  return LEVEL_GATES.filter((g) => g.levelId !== 'look-wb');
}
