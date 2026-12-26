// English run simulator (question-bank E1): replays one stage's runs the way
// `startEnglishRun` + `playEnglishRound` do — the unit's planner (script or
// Leitner + review, `seed = sessionNo`), the review unit for review rounds, the
// skill's tier — and draws each round through `draw`. Returns each run's item
// fingerprints. `seen` per skill is kept like the game keeps it: `generateDraw`
// is the draw before E2 (ignores it), `freshDraw` the game's draw since E2.
// Runs without a pack; `english-draw-with-book-pack.ts` is the draw with one.

import { extraKindsForUnit } from '../../src/english/content/extra-kinds-by-stage';
import { englishItemFingerprint } from '../../src/english/engine/english-item-fingerprint';
import { freshPlannedItem } from '../../src/english/engine/fresh-english-item';
import { generateItem } from '../../src/english/engine/item-generators';
import { createItemPlanner, type PlannedRound } from '../../src/english/engine/item-planner';
import {
  valueCheckAnswer,
  valueCheckSceneFingerprint,
} from '../../src/english/engine/items/value-check-item';
import { plannerForUnit } from '../../src/english/engine/scripted-planner';
import type { EnglishBook } from '../../src/english/english-books';
import type { EnglishBookId, EnglishItem, EnglishUnit } from '../../src/english/english-types';
import { type FactKey, skillKey } from '../../src/learning/fact-key';
import { createLastRunItems, mergeAvoid } from '../../src/learning/last-run-items';
import { rememberSeen } from '../../src/learning/recent-items';
import { mulberry32, type Rng } from '../../src/learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../src/learning/skill-tiers';
import { ISLAND_LEGACY_STAGES } from '../../src/levels/island/island-stage-plan';
import { LOOK_LEGACY_STAGES } from '../../src/levels/look/look-stage-plan';
import { LOOK_EX_STAGES } from '../../src/levels/look-ex/look-ex-stage-plan';
import { LOOK_WB_STAGES } from '../../src/levels/look-wb/look-wb-stage-plan';
import { earlierSkillIds, stageMapSkills, unitForSkill } from '../../src/ui/english/english-run';
import { advanceAttemptsCorrect, REPEAT_SEED, syntheticStats } from './repeat-metrics';

export interface EnglishDrawInput {
  /** The run this round belongs to, from 1. */
  readonly runNo: number;
  readonly planned: PlannedRound;
  readonly tier: SkillTier;
  readonly unit: EnglishUnit;
  readonly rng: Rng;
  /** The skill's remembered fingerprints, then this run's shown ones. */
  readonly seen: readonly number[];
  /** What the run before and this run have shown. */
  readonly lately: readonly number[];
}

export type EnglishDraw = (input: EnglishDrawInput) => EnglishItem;

/** The game's draw before E2: one `generateItem` per round, `seen` ignored. */
export const generateDraw: EnglishDraw = ({ planned, tier, unit, rng }) => {
  const own = planned.ownFallback ?? planned;
  return generateItem(own.skillId, own.kind, tier, unit, rng, {
    pictureFill: planned.ownFallback ? false : planned.pictureFill === true,
    trueFalseLayout: planned.trueFalseLayout,
    extraKind: planned.extraKind,
  });
};

/** The game's draw since E2 (`english-run-round.ts`): re-rolls what `seen` holds. */
export const freshDraw: EnglishDraw = ({ planned, tier, unit, rng, seen, lately }) =>
  freshPlannedItem(planned, tier, unit, rng, seen, lately).item;

/** The level definitions' `legacyStages`: review rounds start after these. */
const LEGACY_STAGES: Readonly<Record<EnglishBookId, number>> = {
  cec: ISLAND_LEGACY_STAGES,
  look: LOOK_LEGACY_STAGES,
  'look-wb': LOOK_WB_STAGES,
  'look-ex': LOOK_EX_STAGES,
};

/** What the skill remembers a shown item by: a value check by its answer scene, like the round. */
const shownFingerprint = (item: EnglishItem): number =>
  item.kind === 'value-check'
    ? valueCheckSceneFingerprint(item, item.scenes?.[valueCheckAnswer(item)] as string)
    : englishItemFingerprint(item);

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
  // One store for the whole simulation, like the game keeps one per child:
  // each session begins its stage scope, reads the previous run and records
  // every item it shows. `generateDraw` ignores `seen`, so the numbers this
  // also reports stay exactly as they were.
  const lastRunItems = createLastRunItems(null);
  const out: number[][] = [];
  for (let sessionNo = 1; sessionNo <= runs; sessionNo++) {
    const lastRun = lastRunItems.begin(`english:${book.id}:${stage}`);
    const planner = plannerForUnit(unit, () =>
      createItemPlanner({
        skills: own,
        stats,
        seed: sessionNo,
        rounds,
        earlierSkills: earlier,
        extraKinds: extraKindsForUnit(book.id, unit),
      }),
    );
    const shown: { key: FactKey; fp: number }[] = [];
    let last: PlannedRound | null = null;
    for (let round = 0; round < rounds; round++) {
      const planned = planner.next(last);
      const key = skillKey(planned.skillId);
      const shownFps = shown.map((s) => s.fp);
      const item = draw({
        runNo: sessionNo,
        planned,
        tier: skillTierOf(stats[key]),
        unit: planned.source === 'review' ? unitForSkill(book, stage, planned.skillId) : unit,
        rng,
        seen: mergeAvoid(stats[key]?.seen ?? [], lastRun.previous, shownFps),
        lately: [...lastRun.previous, ...shownFps],
      });
      const fp = shownFingerprint(item);
      shown.push({ key, fp });
      lastRun.record(fp);
      last = planned;
    }
    for (const { key, fp } of shown) {
      const stat = stats[key];
      if (stat) stats[key] = rememberSeen(stat, fp, key);
    }
    advanceAttemptsCorrect(
      stats,
      shown.map((s) => s.key),
      sessionNo,
    );
    // The game stamps the session on every played skill (the planner's tie-break).
    for (const { key } of shown) {
      const stat = stats[key];
      if (stat) stat.lastSeenSession = sessionNo;
    }
    out.push(shown.map((s) => s.fp));
  }
  return out;
}
