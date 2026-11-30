// Look level "Đảo Look": the Look 1 side region. Stages and the gate come
// from the stage plan; rounds are the definition default (8) — the run reads
// the per-stage rounds from the book. Only the definition is eager; the scene
// is its own chunk. The run itself is `startEnglishRun` (Phase 1B engine,
// book `look`): the shell only frames it.
import type { LevelDefinition } from '../shared/level-types';
import {
  LOOK_LEGACY_STAGES,
  LOOK_STAGES,
  LOOK_UNLOCK_STARS,
} from './look-stage-plan';

const lookLevel: LevelDefinition = {
  id: 'look',
  regionId: 'look',
  // English, not tables, drives the islet; `tables` is a required field with no meaning
  // here, so it holds [2] as numberfort's comment explains for its own tables.
  tables: [2],
  rounds: 8,
  stages: LOOK_STAGES,
  legacyStages: LOOK_LEGACY_STAGES,
  unlockStars: LOOK_UNLOCK_STARS,
  requires: 'bridge',
  load: () => import('./look-scene'),
};

export default lookLevel;
