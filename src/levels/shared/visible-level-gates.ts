// The gates the world builds, labels and lists on the map. The LOOK workbook and extra-book
// gates stay out until a stage of their book is ready, so a half-built book never reaches a
// child.
import { LEVEL_GATES, type LevelGate } from '../../config/level-gate-config';
import { lookExAnyStageReady } from '../look-ex/look-ex-readiness';
import { lookWbAnyStageReady, type ReadinessEnv } from '../look-wb/look-wb-readiness';

export function visibleLevelGates(env?: ReadinessEnv): readonly LevelGate[] {
  return LEVEL_GATES.filter(
    (g) =>
      (g.levelId !== 'look-wb' || lookWbAnyStageReady(env)) &&
      (g.levelId !== 'look-ex' || lookExAnyStageReady(env)),
  );
}
