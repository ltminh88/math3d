// Number patterns (KNTT T1 B4-B12, B8): five terms, one or two hidden.
// Split from unknown-and-pattern-generators.ts (M1): the file was 184 lines and
// the story forms need room. Pure move — same items for the same seeds.
import { pick, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, PATTERN_STEPS, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator } from './reasoning-types';

/** Five terms; tier 1 hides the last, tier 2 the last two, tier 3 one in the middle and the last. */
function pattern(
  skillId: string,
  tier: SkillTier,
  terms: number[],
): ReturnType<ReasoningGenerator> {
  const hidden = tier === 1 ? [4] : tier === 2 ? [3, 4] : [2, 4];
  const shown = terms.map((t, i) => (hidden.includes(i) ? '?' : String(t))).join(', ');
  const steps = hidden.map((i) => numberStep(ref('askTerm', { pos: i + 1 }), terms[i] as number));
  return reasoningItem(skillId, tier, ref('patternNext', { terms: shown }), steps, terms);
}

export const patternAdd: ReasoningGenerator = (rng, tier) => {
  const d = pick(rng, PATTERN_STEPS[tier]);
  const start = randInt(rng, 0, MAX_NUMBER - 4 * d);
  return pattern(
    'pattern-add',
    tier,
    [0, 1, 2, 3, 4].map((i) => start + i * d),
  );
};

export const patternSub: ReasoningGenerator = (rng, tier) => {
  const d = pick(rng, PATTERN_STEPS[tier]);
  const start = randInt(rng, 4 * d, MAX_NUMBER);
  return pattern(
    'pattern-sub',
    tier,
    [0, 1, 2, 3, 4].map((i) => start - i * d),
  );
};

/** Counting along a multiplication table (B4-B12); tier 3 counts down. */
export const patternSkipCount: ReasoningGenerator = (rng, tier) => {
  const d = pick(rng, TIER_RANGES[tier].factors);
  const k = randInt(rng, 1, Math.max(1, Math.floor(MAX_NUMBER / d) - 4));
  const up = [0, 1, 2, 3, 4].map((i) => (k + i) * d);
  // Phase 02: tiers 1–2 count down too (tier 3 already did), doubling the pool.
  const down = tier === 3 || rng() < 0.5;
  return pattern('pattern-skip-count', tier, down ? up.reverse() : up);
};
