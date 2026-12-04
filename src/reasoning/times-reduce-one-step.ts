// gấp / giảm in one step (Math plan Phase 9, B24 and B27): a bare number ("Gấp 6 lên 4
// lần", "Giảm 48 đi 6 lần", every number ≤ 100) or two children. A story is about one
// child's own things, so its start count and its answer both stay ≤ 40, and its nouns
// are small things a child keeps many of.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, pickNames, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningItem } from './reasoning-types';

const ID = 'times-more-vs-times';

/** Largest count of one child's things in a gấp / giảm story (start and answer). */
export const STORY_MAX = 40;

/** Things a child can own dozens of: marbles, sweets, picked flowers, crayons. */
const STORY_NOUNS = ['i:marble', 'i:candy', 'i:flower', 'i:crayon'] as const;

const MAX_BASE: Readonly<Record<SkillTier, number>> = { 1: 10, 2: 20, 3: 25 };

/** Draws n from the tier's tables and a small x ≥ 2 with x × n ≤ cap. */
function smallTimesN(rng: Rng, tier: SkillTier, maxX: number, cap: number): [number, number] {
  for (let t = 0; t < 500; t++) {
    const n = pick(rng, TIER_RANGES[tier].factors);
    const x = randInt(rng, 2, maxX);
    if (x * n <= cap) return [x, n];
  }
  return [4, 3];
}

export function gapOneStep(rng: Rng, tier: SkillTier): ReasoningItem {
  const story = rng() >= 0.5;
  const [a, n] = smallTimesN(rng, tier, MAX_BASE[tier], story ? STORY_MAX : MAX_NUMBER);
  if (!story)
    return reasoningItem(ID, tier, ref('gapBare', { a, n }), [
      numberStep(ref('askGetWhat'), a * n),
    ]);
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, STORY_NOUNS);
  return reasoningItem(ID, tier, ref('gapStory', { who1, who2, a, n, item }), [
    numberStep(ref('askWhoHas', { who: who2, item }), a * n),
  ]);
}

export function giamOneStep(rng: Rng, tier: SkillTier): ReasoningItem {
  const story = rng() >= 0.5;
  const [q, n] = smallTimesN(rng, tier, tier === 1 ? 10 : 20, story ? STORY_MAX : MAX_NUMBER);
  const a = q * n;
  if (!story)
    return reasoningItem(ID, tier, ref('giamBare', { a, n }), [numberStep(ref('askGetWhat'), q)]);
  const [who1, who2] = pickNames(rng);
  const item = pick(rng, STORY_NOUNS);
  return reasoningItem(ID, tier, ref('giamStory', { who1, who2, a, n, item }), [
    numberStep(ref('askWhoHas', { who: who2, item }), q),
  ]);
}
