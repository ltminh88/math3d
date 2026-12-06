// English run simulator (question-bank E1): replays one stage's runs the way
// `startEnglishRun` + `playEnglishRound` do — the unit's planner (script or
// Leitner + review, `seed = sessionNo`), the review unit for review rounds, the
// skill's tier — and draws each round through `draw`. Returns each run's item
// fingerprints. `seen` per skill is kept like the math meter's fresh draw, so E2
// can plug its draw in; today's game draw ignores it. Runs without a pack.

import { englishItemFingerprint } from '../../src/english/engine/english-item-fingerprint';
import { generateItem } from '../../src/english/engine/item-generators';
import { createItemPlanner, type PlannedRound } from '../../src/english/engine/item-planner';
import { plannerForUnit } from '../../src/english/engine/scripted-planner';
import type { EnglishBook } from '../../src/english/english-books';
import type { EnglishBookId, EnglishItem, EnglishUnit } from '../../src/english/english-types';
import { type FactKey, skillKey } from '../../src/learning/fact-key';
import { rememberSeen } from '../../src/learning/recent-items';
import { mulberry32, type Rng } from '../../src/learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../src/learning/skill-tiers';
import { ISLAND_LEGACY_STAGES } from '../../src/levels/island/island-stage-plan';
import { LOOK_LEGACY_STAGES } from '../../src/levels/look/look-stage-plan';
import { LOOK_WB_STAGES } from '../../src/levels/look-wb/look-wb-stage-plan';
import { earlierSkillIds, stageMapSkills, unitForSkill } from '../../src/ui/english/english-run';
import { advanceAttemptsCorrect, REPEAT_SEED, syntheticStats } from './repeat-metrics';

export interface EnglishDrawInput {
  readonly planned: PlannedRound;
  readonly tier: SkillTier;
  readonly unit: EnglishUnit;
  readonly rng: Rng;
  /** The skill's remembered fingerprints, then this run's shown ones. */
  readonly seen: readonly number[];
}

export type EnglishDraw = (input: EnglishDrawInput) => EnglishItem;

/** Today's game draw (`english-run-round.ts`): one `generateItem` per round. */
export const generateDraw: EnglishDraw = ({ planned, tier, unit, rng }) =>
  generateItem(planned.skillId, planned.kind, tier, unit, rng, {
    pictureFill: planned.pictureFill === true,
    trueFalseLayout: planned.trueFalseLayout,
  });

/** The level definitions' `legacyStages`: review rounds start after these. */
const LEGACY_STAGES: Readonly<Record<EnglishBookId, number>> = {
  cec: ISLAND_LEGACY_STAGES,
  look: LOOK_LEGACY_STAGES,
  'look-wb': LOOK_WB_STAGES,
};

export function simulateEnglishStageRuns(
  book: EnglishBook,
  stage: number,
  runs: number,
  draw: EnglishDraw = generateDraw,
): number[][] {
  const unit = book.unitForStage(stage);
  const rounds = book.roundsFor(stage);
  const own = [...unit.skillIds, ...stageMapSkills(book, stage)];
  const reviewApplies = stage > LEGACY_STAGES[book.id] && unit.kind !== 'review';
  const earlier = reviewApplies ? earlierSkillIds(book, stage) : undefined;
  const stats = syntheticStats([...new Set([...own, ...(earlier ?? [])])].map(skillKey));
  const rng = mulberry32(REPEAT_SEED + stage);
  const out: number[][] = [];
  for (let sessionNo = 1; sessionNo <= runs; sessionNo++) {
    const planner = plannerForUnit(unit, () =>
      createItemPlanner({ skills: own, stats, seed: sessionNo, rounds, earlierSkills: earlier }),
    );
    const shown: { key: FactKey; fp: number }[] = [];
    let last: PlannedRound | null = null;
    for (let round = 0; round < rounds; round++) {
      const planned = planner.next(last);
      const key = skillKey(planned.skillId);
      const item = draw({
        planned,
        tier: skillTierOf(stats[key]),
        unit: planned.source === 'review' ? unitForSkill(book, stage, planned.skillId) : unit,
        rng,
        seen: [...(stats[key]?.seen ?? []), ...shown.map((s) => s.fp)],
      });
      shown.push({ key, fp: englishItemFingerprint(item) });
      last = planned;
    }
    for (const { key, fp } of shown) {
      const stat = stats[key];
      if (stat) stats[key] = rememberSeen(stat, fp);
    }
    advanceAttemptsCorrect(
      stats,
      shown.map((s) => s.key),
      sessionNo,
    );
    out.push(shown.map((s) => s.fp));
  }
  return out;
}
