// Number patterns (KNTT T1 B4-B12, B8): five terms, one or two hidden.
// Split from unknown-and-pattern-generators.ts (M1): the file was 184 lines and
// the story forms need room. Pure move — same items for the same seeds.
import { pick, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, PATTERN_STEPS, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningStep } from './reasoning-types';

/** Bare numbers or a story frame, picked uniformly at every tier. */
const PATTERN_FORMS: readonly FormOption<'bare' | 'story'>[] = [
  { form: 'bare', minTier: 1 },
  { form: 'story', minTier: 1 },
];

/** Five terms; tier 1 hides the last, tier 2 the last two, tier 3 one in the middle and the last. */
function patternParts(tier: SkillTier, terms: number[]): { shown: string; steps: ReasoningStep[] } {
  const hidden = tier === 1 ? [4] : tier === 2 ? [3, 4] : [2, 4];
  const shown = terms.map((t, i) => (hidden.includes(i) ? '?' : String(t))).join(', ');
  const steps = hidden.map((i) => numberStep(ref('askTerm', { pos: i + 1 }), terms[i] as number));
  return { shown, steps };
}

function pattern(
  skillId: string,
  tier: SkillTier,
  terms: number[],
): ReturnType<ReasoningGenerator> {
  const { shown, steps } = patternParts(tier, terms);
  return reasoningItem(skillId, tier, ref('patternNext', { terms: shown }), steps, terms);
}

/** Same terms and steps, but the story names the situation; `terms` is added to the params. */
function patternStory(
  skillId: string,
  tier: SkillTier,
  terms: number[],
  storyKey: string,
  extra: Record<string, number | string>,
): ReturnType<ReasoningGenerator> {
  const { shown, steps } = patternParts(tier, terms);
  return reasoningItem(skillId, tier, ref(storyKey, { ...extra, terms: shown }), steps, terms);
}

export const patternAdd: ReasoningGenerator = (rng, tier) => {
  const story = pickForm(rng, tier, PATTERN_FORMS) === 'story';
  // R319 B3: a row of chairs stays plausible — the story form caps the step
  // at 5 and the largest row at 30 chairs (bare form keeps the full range).
  const d = story
    ? pick(
        rng,
        PATTERN_STEPS[tier].filter((x) => x <= 5),
      )
    : pick(rng, PATTERN_STEPS[tier]);
  // Story rows start at 1 chair — a row with 0 chairs is not a row.
  const start = randInt(rng, story ? 1 : 0, story ? 30 - 4 * d : MAX_NUMBER - 4 * d);
  const terms = [0, 1, 2, 3, 4].map((i) => start + i * d);
  if (story) return patternStory('pattern-add', tier, terms, 'patternAddStory', { d });
  return pattern('pattern-add', tier, terms);
};

export const patternSub: ReasoningGenerator = (rng, tier) => {
  const story = pickForm(rng, tier, PATTERN_FORMS) === 'story';
  // R319 B4: a box of sweets stays plausible — the story form caps the step
  // at 5 and the box at 30 sweets (bare form keeps the full range).
  const d = story
    ? pick(
        rng,
        PATTERN_STEPS[tier].filter((x) => x <= 5),
      )
    : pick(rng, PATTERN_STEPS[tier]);
  const start = randInt(rng, 4 * d, story ? 30 : MAX_NUMBER);
  const terms = [0, 1, 2, 3, 4].map((i) => start - i * d);
  if (story) return patternStory('pattern-sub', tier, terms, 'patternSubStory', { start, d });
  return pattern('pattern-sub', tier, terms);
};

/** A basket holds about 40 oranges; a count down from more starts from a crate. */
const downKey = (start: number): string =>
  start > 40 ? 'patternSkipStoryDownCrate' : 'patternSkipStoryDown';

/** Counting along a multiplication table (B4-B12); tier 3 counts down. */
export const patternSkipCount: ReasoningGenerator = (rng, tier) => {
  const story = pickForm(rng, tier, PATTERN_FORMS) === 'story';
  const d = pick(rng, TIER_RANGES[tier].factors);
  const k = randInt(rng, 1, Math.max(1, Math.floor(MAX_NUMBER / d) - 4));
  const up = [0, 1, 2, 3, 4].map((i) => (k + i) * d);
  if (story) {
    // The story counts up or down at every tier; the bare form only counts down at tier 3.
    const down = rng() < 0.5;
    const terms = down ? [...up].reverse() : up;
    return patternStory(
      'pattern-skip-count',
      tier,
      terms,
      down ? downKey(terms[0] as number) : 'patternSkipStoryUp',
      down ? { d, start: terms[0] as number } : { d },
    );
  }
  // Phase 02: tiers 1–2 count down too (tier 3 already did), doubling the pool.
  const down = tier === 3 || rng() < 0.5;
  const terms = down ? up.reverse() : up;
  return pattern('pattern-skip-count', tier, terms);
};
