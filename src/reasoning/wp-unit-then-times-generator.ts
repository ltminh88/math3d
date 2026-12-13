// "boxes equal boxes hold total; how many in m such boxes?" (KNTT T1 B28): total : boxes × m.
// Same tier shape as the other two-step word problems (word-problem-generators.ts).

import { BOX_ITEM_MAX, itemsWithin } from '../arithmetic/word-problem-noun-pools';
import { pick, randInt } from '../learning/seeded-rng';
import { BIG_FRUIT, nounsWithinCap, poolCap } from './child-noun-caps';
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

/** From this many big fruit to a box, a shop or a storeroom packs them in crates. */
const CRATE_FROM = 30;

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
  const low = ctx.minUnit ?? 2;
  const unit = randInt(rng, low, Math.max(low, top));
  const total = boxes * unit;
  // A box holds no more than its cap of a thing (no balls in a box, at most 20
  // cakes, 29 big fruit); 30 or more big fruit go in a crate instead.
  const boxNouns = itemsWithin(ctx.nouns, unit, BOX_ITEM_MAX);
  const crateNouns =
    unit >= CRATE_FROM && ctx.crateKey
      ? BIG_FRUIT.filter((n) => ctx.nouns.includes(n) && !boxNouns.includes(n))
      : [];
  const pool = [...boxNouns, ...crateNouns];
  const item = pick(rng, ctx.who ? nounsWithinCap(pool, total) : pool);
  const crateKey = unit >= CRATE_FROM && BIG_FRUIT.includes(item) ? ctx.crateKey : undefined;
  const story = ref(crateKey ?? ctx.key, {
    ...(ctx.who ? { who: pickName(rng) } : {}),
    boxes,
    total,
    m,
    item,
  });
  const steps = tiered(
    tier,
    numberStep(ref(crateKey ? 'askUnitCrate' : 'askUnit', { item }), unit),
    () =>
      expressionChoiceStep(
        rng,
        PICK_EXPR,
        `${total} : ${boxes} × ${m}`,
        [
          { value: `${total} : ${boxes}`, misconception: 'one-step-only' },
          { value: `${total} + ${m}`, misconception: 'add-instead-of-times' },
          { value: `${total} × ${boxes} : ${m}`, misconception: 'wrong-inverse' },
        ],
        { dropEqualValue: true },
      ),
    numberStep(ref(crateKey ? 'askTotalCrate' : 'askTotal', { m, item }), unit * m),
  );
  return reasoningItem('wp-unit-then-times', tier, story, steps, [unit, unit * m]);
};
