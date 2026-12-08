// Drawing one garden item: which skills belong to each round kind, the
// shaped item for a skill, and the draw around the stage's previous run.
import { type FactKey, skillKey } from '../../learning/fact-key';
import { drawFresh } from '../../learning/fresh-draw';
import type { FactStat } from '../../learning/learning-types';
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { drawAroundPreviousRun } from '../../practice/run-item-draw';
import { numberOptions } from '../../reasoning/reasoning-distractors';
import { reasoningItemForSkill } from '../../reasoning/reasoning-item-for-skill';
import type { ReasoningItem, ReasoningStep } from '../../reasoning/reasoning-types';
import { BAG_VALUE_ITEMS, withFirstOpStep } from './garden-expression-steps';

export type GardenKind = 'pattern' | 'balance' | 'bag' | 'addsub';

const SKILLS_BY_KIND: Readonly<Record<GardenKind, readonly string[]>> = {
  pattern: ['pattern-add', 'pattern-sub', 'pattern-skip-count'],
  balance: ['unknown-add-sub', 'unknown-mul-div'],
  bag: ['expr-order', 'expr-brackets', 'expr-from-story'],
  // 'addsub' has no garden skills: its rounds come from the arithmetic
  // family (garden-add-sub-slots), never from this pool.
  addsub: [],
};
export const KINDS: readonly GardenKind[] = ['pattern', 'balance', 'bag'];

export const GARDEN_SKILLS: readonly string[] = KINDS.flatMap((k) => SKILLS_BY_KIND[k]);

export function gardenKindOf(skillId: string): GardenKind {
  const kind = KINDS.find((k) => SKILLS_BY_KIND[k].includes(skillId));
  if (!kind) throw new Error(`garden: "${skillId}" is not a garden skill`);
  return kind;
}

export const gardenSkillPool = (): FactKey[] => GARDEN_SKILLS.map(skillKey);

/** Tier 1 patterns: pick the last term from three seed packets (the next term and a near miss). */
function withSeedPackets(item: ReasoningItem, rng: Rng): ReasoningItem {
  const [a = 0, b = 0, , d = 0, e = 0] = item.work;
  const step = item.steps[0];
  if (item.steps.length !== 1 || step?.kind !== 'number') return item;
  const options = numberOptions(
    rng,
    e,
    [
      { value: d, misconception: 'wrong-step' },
      { value: e + (b - a), misconception: 'wrong-step' },
    ],
    3,
  ).map((o) => ({ ...o, label: { key: 'gardenPacket', params: { n: o.label.params?.n ?? 0 } } }));
  const packets: ReasoningStep = { kind: 'choice', prompt: step.prompt, options };
  return { ...item, steps: [packets] };
}

/** A reasoning item shaped for the garden's round kinds. */
export function buildGardenItem(skillId: string, rng: Rng, tier: SkillTier): ReasoningItem {
  const valueItem = BAG_VALUE_ITEMS[skillId];
  const item = valueItem ? valueItem(rng, tier) : reasoningItemForSkill(skillId, rng, tier);
  const kind = gardenKindOf(skillId);
  if (kind === 'pattern' && tier === 1) return withSeedPackets(item, rng);
  if (kind === 'bag') return withFirstOpStep(item, rng);
  return item;
}

/**
 * One garden item drawn around the stage's previous run: the shaped item's
 * fingerprint is what the draw avoids (a pattern or bag round is shaped after
 * the draw), so a round never repeats the run before it. Skills never repeat
 * inside a garden run, so the run's own shown items need no separate list.
 * With no previous run it is exactly the draw the garden always made.
 */
export function drawGardenItem(
  skillId: string,
  rng: Rng,
  tier: SkillTier,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  previous: readonly number[] = [],
): ReasoningItem {
  const seen = stats[skillKey(skillId)]?.seen ?? [];
  return drawAroundPreviousRun(
    (avoid, maxTries) =>
      drawFresh(() => buildGardenItem(skillId, rng, tier), itemFingerprint, avoid, maxTries),
    itemFingerprint,
    seen,
    previous,
    [],
  );
}
