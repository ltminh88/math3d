// Island level "Đảo Tiếng Anh": the English side region. Stages and the gate
// come from the stage plan; rounds are the definition default (8) — the run
// reads the per-stage rounds from the book. Only the definition is eager;
// the scene is its own chunk. The run itself is `startEnglishRun` (Phase 1B
// engine): the shell only frames it.
import type { LevelDefinition } from '../shared/level-types';
import {
  ISLAND_LEGACY_STAGES,
  ISLAND_STAGES,
  ISLAND_UNLOCK_STARS,
} from './island-stage-plan';

const islandLevel: LevelDefinition = {
  id: 'island',
  regionId: 'island',
  // English, not tables, drives the island; `tables` is a required field with no meaning
  // here, so it holds [2] as numberfort's comment explains for its own tables.
  tables: [2],
  rounds: 8,
  stages: ISLAND_STAGES,
  legacyStages: ISLAND_LEGACY_STAGES,
  unlockStars: ISLAND_UNLOCK_STARS,
  requires: 'bridge',
  load: () => import('./island-scene'),
};

export default islandLevel;
