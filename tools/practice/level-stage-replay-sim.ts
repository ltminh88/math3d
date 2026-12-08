// Map stages played again: the level's own stage planner plans one stage, the
// run's skill items show in order (each recorded into the stage's last-run
// list, as a level's round flow does when a round opens), then the stage is
// played again. Mirrors the level host: one last-run store per sim, scope
// `${profile}:level:${levelId}:${stage}`. Stats stay as they were, so the runs'
// items are never in `seen` (pushed out by draws elsewhere, or a run left
// before it was saved): only the last-run list keeps a replay off the run
// before it.
import { FLUENCY_ORDER } from '../../src/learning/curriculum-tables';
import { type FactKey, skillKey } from '../../src/learning/fact-key';
import { createLastRunItems } from '../../src/learning/last-run-items';
import type { FactStat } from '../../src/learning/learning-types';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { planSession } from '../../src/learning/session-planner';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import cave from '../../src/levels/cave';
import { planCaveRun } from '../../src/levels/cave/cave-stage-plan';
import city from '../../src/levels/city';
import { planCityRun } from '../../src/levels/city/city-stage-plan';
import field from '../../src/levels/field';
import { planFieldRun } from '../../src/levels/field/field-stage-plan';
import forest from '../../src/levels/forest';
import { planForestRun } from '../../src/levels/forest/forest-stage-plan';
import garden from '../../src/levels/garden';
import { withGardenAddSubRound } from '../../src/levels/garden/garden-add-sub-slots';
import { planGardenRun } from '../../src/levels/garden/garden-round-plan';
import market from '../../src/levels/market';
import { planMarketRun } from '../../src/levels/market/market-stage-plan';
import numberfort from '../../src/levels/numberfort';
import { planNumberfortRun } from '../../src/levels/numberfort/numberfort-stage-plan';
import type { LevelDefinition, LevelLearning } from '../../src/levels/shared/level-types';
import type { ReasoningRoundPlan } from '../../src/levels/shared/reasoning-round-slot';
import tower from '../../src/levels/tower';
import { planTowerRun } from '../../src/levels/tower/tower-stage-plan';
import valley from '../../src/levels/valley';
import { buildValleyRounds } from '../../src/levels/valley/valley-round-flow';
import { planValleyRun } from '../../src/levels/valley/valley-stage-plan';
import workshop from '../../src/levels/workshop';
import { planWorkshopRounds } from '../../src/levels/workshop/workshop-round-plan';
import { planWorkshopSkills } from '../../src/levels/workshop/workshop-stations';
import { itemFingerprint, itemSignature } from '../../src/practice/item-fingerprint';
import type { ReasoningItem } from '../../src/reasoning/reasoning-types';
import { REPEAT_SEED, type RunRecord, recordRuns, syntheticStats } from './repeat-metrics';
import { SIM_PROFILE } from './repeat-run-simulators';

type StageItems = (
  learning: LevelLearning,
  definition: LevelDefinition,
  stage: number,
) => readonly ReasoningItem[];

const reasoningItem = (plan: ReasoningRoundPlan | null): ReasoningItem[] =>
  plan ? [plan.item] : [];

/** The math levels whose skill items draw fresh, and the skill items one stage run shows, in order. */
export const STAGE_LEVELS: Readonly<
  Record<string, { readonly definition: LevelDefinition; readonly items: StageItems }>
> = {
  field: { definition: field, items: (l, d, s) => reasoningItem(planFieldRun(l, d, s).reasoning) },
  forest: {
    definition: forest,
    items: (l, d, s) => reasoningItem(planForestRun(l, d, s).reasoning),
  },
  city: { definition: city, items: (l, d, s) => reasoningItem(planCityRun(l, d, s).reasoning) },
  tower: { definition: tower, items: (l, d, s) => reasoningItem(planTowerRun(l, d, s).reasoning) },
  // The garden scene splices its add/sub round into the planned run; the
  // pattern, balance and bag rounds draw through the same plan.
  garden: {
    definition: garden,
    items: (l, d, s) =>
      withGardenAddSubRound(planGardenRun(l, d, s), l.stats(), l.rng, s, l.lastRun?.previous).map(
        (r) => r.item,
      ),
  },
  valley: {
    definition: valley,
    items: (l, d, s) =>
      buildValleyRounds(
        planValleyRun(l, d, s).rounds,
        l.rng,
        l.stats(),
        l.lastRun?.previous ?? [],
      ).map((r) => r.item),
  },
  workshop: {
    definition: workshop,
    items: (l, d, s) =>
      planWorkshopRounds(
        planWorkshopSkills(l.stats(), l.rng, d.rounds, s),
        l.stats(),
        l.rng,
        l.lastRun?.previous ?? [],
      ).map((r) => r.item),
  },
  cave: { definition: cave, items: (l, d, s) => planCaveRun(l, d, s).chambers.map((c) => c.item) },
  market: {
    definition: market,
    items: (l, d, s) => planMarketRun(l, d, s).rounds.map((r) => r.item),
  },
  numberfort: {
    definition: numberfort,
    items: (l, d, s) => planNumberfortRun(l, d, s).rounds.map((r) => r.item),
  },
};

/** Every non-English skill attempted once, boxes spread 1-5: every stage can open its rounds. */
export function stageSkillStats(): Record<FactKey, FactStat> {
  const skills = SKILL_CATALOG.filter((s) => s.family !== 'english').map((s) => skillKey(s.id));
  return syntheticStats(skills);
}

export interface StageReplayOpts {
  seed?: number;
  /** Each run replays the same draw stream: then only the last-run list can change a run. */
  sameStream?: boolean;
  profileId?: string;
  stats?: Record<FactKey, FactStat>;
}

/** Plays one stage of a level `runs` times; one record per run (its skill items' signatures). */
export function simulateStageReplays(
  levelId: string,
  stage: number,
  runs: number,
  opts: StageReplayOpts = {},
): RunRecord[] {
  const level = STAGE_LEVELS[levelId];
  if (!level) throw new Error(`No stage replay for level ${levelId}`);
  const { seed = REPEAT_SEED, sameStream = false, profileId = SIM_PROFILE } = opts;
  const { definition } = level;
  const stats = opts.stats ?? stageSkillStats();
  const tables = [...definition.tables].sort(
    (a, b) => FLUENCY_ORDER.indexOf(a) - FLUENCY_ORDER.indexOf(b),
  );
  const store = createLastRunItems(null);
  const scope = `${profileId}:level:${levelId}:${stage}`;
  let rng = mulberry32(seed);
  const sigs: string[][] = [];
  for (let r = 0; r < runs; r++) {
    if (sameStream) rng = mulberry32(seed);
    const lastRun = store.begin(scope);
    const learning: LevelLearning = {
      stats: () => stats,
      sessionNo: 1,
      rng,
      planSession: (pool, length) =>
        planSession({ stats, pool, tables, sessionNo: 1, rng, length }),
      record: () => {},
      lastRun,
    };
    const items = level.items(learning, definition, stage);
    for (const item of items) lastRun.record(itemFingerprint(item));
    sigs.push(items.map(itemSignature));
  }
  return recordRuns(sigs);
}
