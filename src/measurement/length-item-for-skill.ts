// One entry point for the length-ladder skills (boost, Phase 1B): a meas-len-*
// skill id + rng + tier -> a LengthItem (2B: every item carries its
// `length-ladder` scene). The ladder level defaults to the tier's ladder
// (tier 1 -> L0-1, tier 2 -> L2-3, tier 3 -> L4-5); 4A will feed the real
// `ladderTierOf(stat)` here when weak-spot weighting lands.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ItemDrawOptions } from '../practice/item-for-skill';
import type { Misconception } from '../reasoning/reasoning-types';
import { measLenAddSub } from './length-add-sub-generators';
import { measLenChooseUnit, measLenCompare, measLenOrder } from './length-compare-order-generators';
import { measLenConvert, measLenConvertFar, measLenLadder } from './length-ladder-generators';
import { measLenMixed } from './length-mixed-unit-generators';
import type { LengthItem } from './length-scene-types';
import { ladderForTier } from './length-units';

/** Bounded retries for a forced draw (Phase 5B). */
const FORCED_TRIES = 200;

/** True when one of the item's choice options carries this bug. */
const offersBug = (item: LengthItem, bug: Misconception): boolean =>
  item.steps.some((s) => s.kind === 'choice' && s.options.some((o) => o.misconception === bug));

/** A length generator takes the ladder level too (L0-L5). */
export type LengthGenerator = (rng: Rng, tier: SkillTier, ladder: number) => LengthItem;

const GENERATORS: Readonly<Record<string, LengthGenerator>> = {
  'meas-len-ladder': measLenLadder,
  'meas-len-convert': measLenConvert,
  'meas-len-convert-far': measLenConvertFar,
  'meas-len-compare': measLenCompare,
  'meas-len-order': measLenOrder,
  'meas-len-choose-unit': measLenChooseUnit,
  'meas-len-mixed': measLenMixed,
  'meas-len-add-sub': measLenAddSub,
};

/** The length-ladder skills (catalog order) that have a generator. */
export const LENGTH_SKILLS: readonly string[] = Object.keys(GENERATORS);

export const isLengthSkill = (id: string): boolean => id in GENERATORS;

/** Pure and deterministic for a seeded `rng`; throws for skills without a generator. */
export function lengthItemForSkill(
  id: string,
  rng: Rng,
  tier: SkillTier,
  ladder: number = ladderForTier(tier, rng),
  options?: ItemDrawOptions,
): LengthItem {
  const generate = GENERATORS[id];
  if (!generate) throw new Error(`length: no generator for skill "${id}"`);
  const forced = options?.forcedBugs?.[0];
  if (forced === undefined) return generate(rng, tier, ladder);
  // Phase 5B: a forced bug re-draws until the item offers it as a wrong
  // option. Tier 1 length items are number-entry (no options), so a forced
  // draw runs at tier 2. Falls back to the last draw if the bug never
  // appears (does not happen for the 4 R181 bugs — the forced-draw test
  // pins it).
  const effectiveTier = tier === 1 ? 2 : tier;
  let item = generate(rng, effectiveTier, ladder);
  for (let t = 0; t < FORCED_TRIES && !offersBug(item, forced); t++) {
    item = generate(rng, effectiveTier, ladder);
  }
  return item;
}
