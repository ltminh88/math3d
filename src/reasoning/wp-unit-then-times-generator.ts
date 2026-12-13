// "boxes equal boxes hold total; how many in m such boxes?" (KNTT T1 B28): total : boxes × m.
// Same tier shape as the other two-step word problems (word-problem-generators.ts).
import { pick, randInt } from '../learning/seeded-rng';
import { nounsWithinCap, poolCap } from './child-noun-caps';
import {
  expressionChoiceStep,
  numberStep,
  pickName,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator } from './reasoning-types';
import { WP_UNIT_THEN_TIMES } from './word-problem-contexts';
import { PICK_EXPR, tiered } from './word-problem-generators';

/** `boxes` equal boxes hold `total`; how many in `m` boxes? total : boxes × m. */
export const wpUnitThenTimes: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const ctx = pick(rng, WP_UNIT_THEN_TIMES);
  const boxes = pick(rng, factors);
  const m = pick(
    rng,
    factors.filter((f) => f !== boxes),
  );
  const most = Math.floor(MAX_NUMBER / Math.max(boxes, m));
  // A named child packs the whole total, so it stays within what one child holds.
  const top = ctx.who ? Math.min(most, Math.floor(poolCap(ctx.nouns) / boxes)) : most;
  const unit = randInt(rng, 2, Math.max(2, top));
  const total = boxes * unit;
  const item = pick(rng, ctx.who ? nounsWithinCap(ctx.nouns, total) : ctx.nouns);
  const story = ref(ctx.key, {
    ...(ctx.who ? { who: pickName(rng) } : {}),
    boxes,
    total,
    m,
    item,
  });
  const steps = tiered(
    tier,
    numberStep(ref('askUnit', { item }), unit),
    () =>
      expressionChoiceStep(rng, PICK_EXPR, `${total} : ${boxes} × ${m}`, [
        { value: `${total} : ${boxes}`, misconception: 'one-step-only' },
        { value: `${total} + ${m}`, misconception: 'add-instead-of-times' },
        { value: `${total} × ${boxes} : ${m}`, misconception: 'wrong-inverse' },
      ]),
    numberStep(ref('askTotal', { m, item }), unit * m),
  );
  return reasoningItem('wp-unit-then-times', tier, story, steps, [unit, unit * m]);
};
