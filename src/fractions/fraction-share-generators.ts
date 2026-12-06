// M5 second situation of fraction-of-set-number: the teacher shares school things
// equally among n children, each child gets 1/n of them. Same n and set-size limits as
// the bare form; each child gets at least 2 and at most a believable amount of one thing.
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberChoiceStep, numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { fractionItem } from './fraction-distractors';
import type { FractionItem } from './fraction-scene-types';

/** Things a teacher hands out, with the most one child gets. */
const SHARE_NOUNS: readonly (readonly [string, number])[] = [
  ['i:candy', 10],
  ['i:pencil', 5],
  ['i:notebook', 10],
  ['i:label', 10],
  ['i:crayon', 10],
];

/** One item of the share story for denominator n and set limit max (n | count). */
export function shareEqualItem(rng: Rng, tier: SkillTier, n: number, max: number): FractionItem {
  const [item, cap] = pick(rng, SHARE_NOUNS);
  const parts: number[] = [];
  for (let part = 2; part <= cap && part * n <= max; part++) parts.push(part);
  const part = pick(rng, parts);
  const count = part * n;
  const story = ref('shareEqualStory', { item, count, n });
  const ask = ref('askEachFriend', { item });
  if (tier === 3) {
    // Second step: k children altogether (k < n; for n = 2 both children, the whole set).
    const ks: number[] = [];
    for (let k = 2; k < n; k++) ks.push(k);
    const k = ks.length > 0 ? pick(rng, ks) : 2;
    const steps: ReasoningStep[] = [
      numberStep(ask, part),
      numberStep(ref('askKFriends', { k, item }), k * part),
    ];
    return fractionItem('fraction-of-set-number', tier, story, steps, [part, k * part]);
  }
  if (tier === 2) {
    const step = numberChoiceStep(rng, ask, part, [
      { value: count, misconception: 'forget-divide' as const },
      { value: n, misconception: 'wrong-denominator' as const },
    ]);
    return fractionItem('fraction-of-set-number', tier, story, [step]);
  }
  return fractionItem('fraction-of-set-number', tier, story, [numberStep(ask, part)]);
}
