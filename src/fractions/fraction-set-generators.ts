// KNTT T1 B14 (một phần mấy), fraction of a set: N divisible by n, N ≤ 45 (phase 12).
// fraction-of-set-circle shows the set as a picture (scene); fraction-of-set-number and
// fraction-wp are pure numbers (scene-free), so B14 is playable before phase 16.
import { pick, type Rng } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberChoiceStep, numberStep, ref } from '../reasoning/reasoning-distractors';
import { CHILD_MAX } from '../reasoning/reasoning-ranges';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { fractionItem, fractionSceneItem, setScene } from './fraction-distractors';
import { DENOMINATORS, SET_MAX } from './fraction-ranges';
import type { FractionGenerator } from './fraction-scene-types';
import { capPilePart } from './fraction-set-pile-caps';
import { shareEqualItem } from './fraction-share-generators';

/** Nouns a set can be made of. Not every one fits every story: see the edible and the
 *  packable subsets below. */
const NOUNS = [
  'i:marble',
  'i:candy',
  'i:apple',
  'i:orange',
  'i:banana',
  'i:mango',
  'i:cake',
  'i:fish',
  'i:chicken',
] as const;

/** What a child can eat: the eat story never names a marble or a live animal. */
const EDIBLE_NOUNS = NOUNS.filter((n) => n !== 'i:marble' && n !== 'i:fish' && n !== 'i:chicken');
/** What can be put in a box: the pack story never names a live animal. */
const PACKABLE_NOUNS = NOUNS.filter((n) => n !== 'i:fish' && n !== 'i:chicken');
/** What can be shared or given away: a child shares and gives things, not live
 * animals, and never holds a pile of cakes to give away. */
const SHARE_GIVE_NOUNS = NOUNS.filter((n) => n !== 'i:fish' && n !== 'i:chicken' && n !== 'i:cake');
/** A set size N divisible by n, at least 2n (so one part is at least 2), at most `max`. */
const setSize = (rng: Rng, n: number, max: number): number => {
  const multiples: number[] = [];
  for (let k = 2; k * n <= max; k++) multiples.push(k * n);
  return pick(rng, multiples);
};

/** The two named traps for "1/n of N": answering N, or answering n. */
const divideCandidates = (total: number, n: number) => [
  { value: total, misconception: 'forget-divide' as const },
  { value: n, misconception: 'wrong-denominator' as const },
];

export const fractionOfSetCircle: FractionGenerator = (rng, tier) => {
  const n = tier === 1 ? 2 : tier === 2 ? pick(rng, [3, 4, 5]) : pick(rng, DENOMINATORS);
  const max = tier === 1 ? 8 : tier === 2 ? 30 : SET_MAX;
  const total = setSize(rng, n, max);
  const part = total / n;
  const item = pick(rng, NOUNS);
  const cols = total <= 12 ? 4 : 6;
  const marked = Array.from({ length: part }, (_, k) => k);
  const sceneData = setScene(total, marked, cols);
  const story = ref('setCircleStory', { item, count: total, n });
  if (tier === 3) {
    const steps: ReasoningStep[] = [
      numberStep(ref('askMarked', { item }), part),
      numberStep(ref('askLeft', { item }), total - part),
    ];
    return fractionSceneItem('fraction-of-set-circle', tier, story, steps, sceneData, [
      part,
      total - part,
    ]);
  }
  if (tier === 2) {
    const step = numberChoiceStep(
      rng,
      ref('askMarked', { item }),
      part,
      divideCandidates(total, n),
    );
    return fractionSceneItem('fraction-of-set-circle', tier, story, [step], sceneData);
  }
  return fractionSceneItem(
    'fraction-of-set-circle',
    tier,
    story,
    [numberStep(ref('askMarked', { item }), part)],
    sceneData,
  );
};

/** M5: the teacher shares school things among n children (fraction-share-generators.ts). */
const SET_NUMBER_FORMS: readonly FormOption<'parts' | 'share'>[] = [
  { form: 'parts', minTier: 1 },
  { form: 'share', minTier: 1 },
];

export const fractionOfSetNumber: FractionGenerator = (rng, tier) => {
  const n =
    tier === 1
      ? pick(rng, [2, 3])
      : tier === 2
        ? pick(rng, [2, 3, 4, 5, 6])
        : pick(rng, DENOMINATORS);
  const max = tier === 1 ? 12 : tier === 2 ? 30 : SET_MAX;
  if (pickForm(rng, tier, SET_NUMBER_FORMS) === 'share') return shareEqualItem(rng, tier, n, max);
  const total = setSize(rng, n, max);
  const part = total / n;
  const item = pick(rng, PACKABLE_NOUNS);
  const story = ref('setNumberStory', { item, count: total, n });
  if (tier === 3) {
    // Second step: k parts altogether (k < n; for n = 2 the two parts are the whole set).
    const ks: number[] = [];
    for (let k = 2; k < n; k++) ks.push(k);
    const k = ks.length > 0 ? pick(rng, ks) : 2;
    const steps: ReasoningStep[] = [
      numberStep(ref('askOnePart', { item }), part),
      numberStep(ref('askKParts', { k, item }), k * part),
    ];
    return fractionItem('fraction-of-set-number', tier, story, steps, [part, k * part]);
  }
  if (tier === 2) {
    const step = numberChoiceStep(
      rng,
      ref('askOnePart', { item }),
      part,
      divideCandidates(total, n),
    );
    return fractionItem('fraction-of-set-number', tier, story, [step]);
  }
  return fractionItem('fraction-of-set-number', tier, story, [
    numberStep(ref('askOnePart', { item }), part),
  ]);
};

type WpContext = 'share' | 'eat' | 'class' | 'read' | 'give' | 'pack';
const WP_STORIES: Record<WpContext, { story: string; ask: string }> = {
  share: { story: 'wpShare', ask: 'askWpGive' },
  eat: { story: 'wpEat', ask: 'askWpEat' },
  class: { story: 'wpClass', ask: 'askWpClass' },
  read: { story: 'wpRead', ask: 'askWpRead' },
  give: { story: 'wpGive', ask: 'askWpGive' },
  pack: { story: 'wpPack', ask: 'askWpPack' },
};

export const fractionWp: FractionGenerator = (rng, tier) => {
  const n =
    tier === 1
      ? pick(rng, [2, 3, 4])
      : tier === 2
        ? pick(rng, [2, 3, 4, 5, 6])
        : pick(rng, DENOMINATORS);
  // Tier 3 only tells stories about one child's things, so it stops at what a
  // child holds.
  const max = tier === 1 ? 24 : tier === 2 ? 36 : CHILD_MAX;
  // Tier 1 follows the division tables lesson, so the share it asks for (the quotient)
  // stays within the tables: the whole set is at most 10 shares.
  const drawnPart = setSize(rng, n, tier === 1 ? Math.min(max, 10 * n) : max) / n;
  // Tier 3 asks a second step ("how many are left?"), which only the stories
  // with a noun can phrase (share/eat/give/pack). A tier-1 class story needs
  // 24–40 children in shares of at most 10, which halves cannot make, so the
  // class story is left out when n is 2 there.
  const contexts: readonly WpContext[] =
    tier === 3
      ? ['share', 'eat', 'give', 'pack']
      : ['share', 'eat', 'class', 'read', 'give', 'pack'];
  const ctx = pick(rng, tier === 1 && n === 2 ? contexts.filter((c) => c !== 'class') : contexts);
  // One child eats two or three of something, not ten: a larger drawn share folds into 2–3
  // (no extra draw, so the other stories keep the amounts they had).
  let part = ctx === 'eat' ? 2 + ((drawnPart - 2) % 2) : drawnPart;
  if (ctx === 'class') {
    // A class has 24–40 children, whatever the tier's own cap drew.
    const parts: number[] = [];
    for (let k = Math.ceil(24 / n); k * n <= 40 && (tier > 1 || k <= 10); k++) parts.push(k);
    part = pick(rng, parts);
  }
  const { story, ask } = WP_STORIES[ctx];
  const item = pick(
    rng,
    ctx === 'eat'
      ? EDIBLE_NOUNS
      : ctx === 'pack'
        ? PACKABLE_NOUNS
        : ctx === 'share' || ctx === 'give'
          ? SHARE_GIVE_NOUNS
          : NOUNS,
  );
  part = capPilePart(ctx, item, part, n);
  const total = part * n;
  const withNoun = ctx !== 'class' && ctx !== 'read';
  const storyRef = ref(story, withNoun ? { item, count: total, n } : { count: total, n });
  const askRef = ref(ask, withNoun ? { item } : undefined);
  if (tier === 3) {
    const steps: ReasoningStep[] = [
      numberStep(askRef, part),
      numberStep(ref('askWpLeft', { item }), total - part),
    ];
    return fractionItem('fraction-wp', tier, storyRef, steps, [part, total - part]);
  }
  if (tier === 2) {
    const step = numberChoiceStep(rng, askRef, part, divideCandidates(total, n));
    return fractionItem('fraction-wp', tier, storyRef, [step]);
  }
  return fractionItem('fraction-wp', tier, storyRef, [numberStep(askRef, part)]);
};
