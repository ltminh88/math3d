// When an old level (field, forest, city, tower) plays its one reasoning round (pure; phases
// 05-08 do not use it). Only once the child knows the run's facts (3+ of them in Leitner box 3+)
// or has met one of the level's reasoning skills before, so a fresh profile and the seeded parity
// playthrough never see one. The round takes the last slot: the run keeps its length.
import { type FactKey, skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import type { Rng } from '../../learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../learning/skill-tiers';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { PracticeItem } from '../../practice/practice-scene';
import { drawRunItem } from '../../practice/run-item-draw';

export const MASTERED_BOX = 3;
export const MIN_MASTERED_FACTS = 3;

type Stats = Readonly<Record<FactKey, FactStat | undefined>>;

export function reasoningSlot(
  stats: Stats,
  facts: readonly FactKey[],
  skills: readonly string[],
): boolean {
  if (facts.length < 2) return false;
  const mastered = facts.filter((k) => (stats[k]?.box ?? 0) >= MASTERED_BOX).length;
  const seen = skills.some((id) => (stats[skillKey(id)]?.attempts ?? 0) > 0);
  return mastered >= MIN_MASTERED_FACTS || seen;
}

/** Skills take turns: the one seen least, list order on ties. */
export function chooseReasoningSkill(stats: Stats, skills: readonly string[]): string {
  const attempts = (id: string) => stats[skillKey(id)]?.attempts ?? 0;
  const first = skills[0];
  if (first === undefined) throw new Error('reasoning round: no skills');
  return skills.reduce((best, id) => (attempts(id) < attempts(best) ? id : best), first);
}

export interface ReasoningRoundPlan {
  readonly skillId: string;
  readonly tier: SkillTier;
  /** `sk:<skillId>`: what the round is recorded under. */
  readonly factKey: FactKey;
  readonly item: PracticeItem;
}

export interface PlanReasoningInput {
  stats: Stats;
  /** The run's planned facts (before the reasoning round takes the last slot). */
  facts: readonly FactKey[];
  skills: readonly string[];
  rng: Rng;
  /** Stage 4: the reasoning round is the stage's content, not a reward for known tables. */
  force?: boolean;
  /** What the stage's previous run showed: the round's item is drawn around it. */
  previous?: readonly number[];
}

/** The run's reasoning round, or null; the rng is only used when there is one. */
export function planReasoningRound(input: PlanReasoningInput): ReasoningRoundPlan | null {
  const { stats, facts, skills, rng, force, previous } = input;
  if (!force && !reasoningSlot(stats, facts, skills)) return null;
  const skillId = chooseReasoningSkill(stats, skills);
  const factKey = skillKey(skillId);
  const tier = skillTierOf(stats[factKey]);
  const item = levelSkillItem(skillId, rng, tier, stats, new Set(), previous);
  return { skillId, tier, factKey, item };
}

/**
 * One skill item for a level round, drawn fresh: the candidate avoids the
 * skill's `seen` list, then what the stage's previous run showed (`previous`),
 * then the fingerprints already drawn in this stage (`shown`, oldest first),
 * and the drawn item's fingerprint is recorded into `shown` so a later draw of
 * the same skill in the same stage draws a different item. The caller owns one
 * `shown` set per stage plan (fingerprints carry their skill id, so one flat
 * set serves every skill in the stage). With empty `seen`, `previous` and
 * `shown` this is bit-identical to `itemForSkill` (same item, same next rng
 * value); with no previous run it is the draw it always was.
 */
export function levelSkillItem(
  id: string,
  rng: Rng,
  tier: SkillTier,
  stats: Stats,
  shown: Set<number> = new Set(),
  previous: readonly number[] = [],
): PracticeItem {
  const seen = stats[skillKey(id)]?.seen ?? [];
  const item = drawRunItem(id, rng, tier, seen, previous, [...shown]);
  shown.add(itemFingerprint(item));
  return item;
}

/** Facts of the standard rounds: the last one gives way to the reasoning round. */
export const standardFacts = (
  facts: readonly FactKey[],
  plan: ReasoningRoundPlan | null,
): FactKey[] => (plan ? facts.slice(0, -1) : [...facts]);
