// The twelve gates in map order, with each gate's rounds and stage skill pool.
import { lookUnitForStage } from '../../src/english/content/look/look-units';
import { unitForStage } from '../../src/english/content/units';
import type { FactKey } from '../../src/learning/fact-key';
import type { FactStat } from '../../src/learning/learning-types';
import type { Rng } from '../../src/learning/seeded-rng';
import { planCaveStageSkills } from '../../src/levels/cave/cave-stage-plan';
import { stageReasoningSkills as citySkills } from '../../src/levels/city/city-stage-plan';
import { stageReasoningSkills as fieldSkills } from '../../src/levels/field/field-stage-plan';
import { stageReasoningSkills as forestSkills } from '../../src/levels/forest/forest-stage-plan';
import { GARDEN_STAGE_SKILLS } from '../../src/levels/garden/garden-round-plan';
import { planMarketStageSkills } from '../../src/levels/market/market-stage-plan';
import { planNumberfortStageSkills } from '../../src/levels/numberfort/numberfort-stage-plan';
import { stageReasoningSkills as towerSkills } from '../../src/levels/tower/tower-stage-plan';
import { stageSkills as valleySkills } from '../../src/levels/valley/valley-stage-plan';
import { planWorkshopSkills } from '../../src/levels/workshop/workshop-stations';

export type Stats = Record<FactKey, FactStat>;
export interface Gate {
  readonly id: string;
  readonly rounds: number;
  readonly skills: (stats: Stats, stage: number, rng: Rng) => readonly string[];
  /** The plan already chose one skill per round. */
  readonly planned?: boolean;
}
export const GATES: readonly Gate[] = [
  { id: 'field', rounds: 5, skills: (_s, st) => fieldSkills(st) },
  { id: 'garden', rounds: 6, skills: (_s, st) => GARDEN_STAGE_SKILLS[Math.min(st, 5)] ?? [] },
  { id: 'forest', rounds: 5, skills: (_s, st) => forestSkills(st) },
  { id: 'city', rounds: 5, skills: (_s, st) => citySkills(st) },
  { id: 'tower', rounds: 7, skills: (_s, st) => towerSkills(st) },
  { id: 'valley', rounds: 6, skills: (_s, st) => valleySkills(st) },
  {
    id: 'workshop',
    rounds: 6,
    planned: true,
    skills: (s, st, rng) => planWorkshopSkills(s, rng, 6, st),
  },
  { id: 'cave', rounds: 7, planned: true, skills: (s, st) => planCaveStageSkills(s, 7, st) },
  { id: 'market', rounds: 6, planned: true, skills: (s, st) => planMarketStageSkills(s, 6, st) },
  {
    id: 'numberfort',
    rounds: 6,
    planned: true,
    skills: (s, st) => planNumberfortStageSkills(s, 6, st),
  },
  { id: 'island', rounds: 8, skills: (_s, st) => unitForStage(st).skillIds },
  { id: 'look', rounds: 8, skills: (_s, st) => lookUnitForStage(st).skillIds },
];
