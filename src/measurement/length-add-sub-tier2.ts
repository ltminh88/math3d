// Add/sub generator (boost, Phase 1B): tier 2 — two different units, one conversion.

import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import {
  addFittingObjects,
  LEN_ADD_OBJECTS,
  LEN_CUTABLE_OBJECTS,
  partWithBug,
  pickFittingItem,
} from './length-add-sub-objects';
import { dedupeCandidates, lenQtyChoiceStep } from './length-bug-catalogue';
import { type LengthItem, ladderScene, lengthItem } from './length-scene-types';
import { type LengthUnit, MM_PER_UNIT } from './length-units';
import { LENGTH_LADDER_MAX } from './measurement-ranges';

/** meas-len-add-sub tier 2: two different units, one conversion. */
export const measLenAddSubTier2 = (rng: Rng, tier: SkillTier, add: boolean): LengthItem => {
  // Two different units, one conversion: bug values per part, then combine.
  // Add keeps the total <= 1000 (so m only subtracts); sub keeps it positive.
  const [bigUnit, smallUnit] = pick(
    rng,
    add
      ? [
          ['dm', 'cm'],
          ['cm', 'mm'],
        ]
      : [
          ['m', 'cm'],
          ['dm', 'cm'],
          ['cm', 'mm'],
        ],
  ) as readonly [LengthUnit, LengthUnit];
  const to: LengthUnit = smallUnit;
  let a =
    bigUnit === 'm'
      ? randInt(rng, 1, 5)
      : bigUnit === 'cm'
        ? randInt(rng, 10, 20)
        : randInt(rng, 2, 9);
  let aMm = a * MM_PER_UNIT[bigUnit];
  const perB = MM_PER_UNIT[smallUnit];
  let b: number;
  if (add) {
    // R302: the joined piece is at least a fifth of the original, the
    // total stays within the ladder, and the joined length still fits
    // the object's true range — redraw the pair while any of these fails.
    let guard = 0;
    let ok = false;
    b = 0;
    while (!ok && guard < 100) {
      const lo = Math.max(Math.ceil(50 / perB), Math.ceil(aMm / 5 / perB));
      const hi = Math.min(90, Math.floor((LENGTH_LADDER_MAX - aMm) / perB));
      b = randInt(rng, lo, Math.max(lo, hi));
      ok = lo <= hi && addFittingObjects(aMm, aMm + b * perB).length > 0;
      if (!ok) {
        a =
          bigUnit === 'm'
            ? randInt(rng, 1, 5)
            : bigUnit === 'cm'
              ? randInt(rng, 10, 20)
              : randInt(rng, 2, 9);
        aMm = a * MM_PER_UNIT[bigUnit];
      }
      guard += 1;
    }
    if (!ok) {
      a = bigUnit === 'cm' ? 10 : 2;
      aMm = a * MM_PER_UNIT[bigUnit];
      b = Math.max(Math.ceil(50 / perB), Math.ceil(aMm / 5 / perB));
    }
  } else {
    // A subtraction leaves at least a quarter of the original, and the
    // cut piece is at least 30 mm.
    const bMax = Math.floor((3 * aMm) / 4 / perB);
    const cutLo = Math.ceil(30 / perB);
    b = randInt(rng, cutLo, Math.max(cutLo, Math.min(90, bMax)));
  }
  const bMm = b * perB;
  const total = (add ? aMm + bMm : aMm - bMm) / MM_PER_UNIT[to];
  // R297 (4b): the object fits the length it is drawn at.
  // R301: subtraction only uses objects you can cut.
  // R302: addition only uses objects you can join onto, and the joined
  // length fits the object.
  const item = pickFittingItem(
    rng,
    aMm,
    add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
    add ? aMm + bMm : undefined,
  );
  const story = ref(add ? 'lenAddStory' : 'lenSubStory', {
    item,
    a,
    ua: bigUnit,
    b,
    ub: smallUnit,
  });
  const candidates = dedupeCandidates(
    (['unit-factor', 'ignore-unit'] as const).flatMap((bug) => {
      const v =
        partWithBug(bug, a, bigUnit, to) + (add ? 1 : -1) * partWithBug(bug, b, smallUnit, to);
      return v > 0 && v <= LENGTH_LADDER_MAX && v !== total
        ? [{ value: v, misconception: bug } satisfies Candidate<number>]
        : [];
    }),
    total,
  );
  return lengthItem(
    reasoningItem('meas-len-add-sub', tier, story, [
      lenQtyChoiceStep(rng, ref(add ? 'lenAskTotal' : 'lenAskLeft', { to }), total, to, candidates),
    ]),
    ladderScene(bigUnit, smallUnit),
  );
};
