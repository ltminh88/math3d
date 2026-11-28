// Look level "Đảo Look": the Look 1 side region, eight stages of eight rounds
// each. Only the definition is eager; the scene is its own chunk. The run itself is
// `startEnglishRun` (Phase 1B engine, book `look`): the shell only frames it.
import type { LevelDefinition } from '../shared/level-types';
import { LOOK_ROUNDS, LOOK_STAGES } from './look-stage-plan';

const lookLevel: LevelDefinition = {
  id: 'look',
  regionId: 'look',
  // English, not tables, drives the islet; `tables` is a required field with no meaning
  // here, so it holds [2] as numberfort's comment explains for its own tables.
  tables: [2],
  rounds: LOOK_ROUNDS,
  stages: LOOK_STAGES,
  requires: 'bridge',
  load: () => import('./look-scene'),
};

export default lookLevel;
