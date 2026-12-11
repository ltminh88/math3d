// Add/sub generator (boost, Phase 1B): tier 3 — two mixed values, one operation.

import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type Candidate, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import {
  addFittingObjects,
  LEN_ADD_OBJECTS,
  LEN_CUTABLE_OBJECTS,
  mixedWithBug,
  pickFittingItem,
} from './length-add-sub-objects';
import { dedupeCandidates, lenQtyChoiceStep } from './length-bug-catalogue';
import type { Mixed } from './length-mixed-unit-generators';
import { mixedMm } from './length-mixed-unit-generators';
import { type LengthItem, ladderScene, lengthItem } from './length-scene-types';
import { formatMixed, type LengthUnit, MM_PER_UNIT } from './length-units';
import { LENGTH_LADDER_MAX } from './measurement-ranges';

/** meas-len-add-sub tier 3: two mixed values, one operation. */
export const measLenAddSubTier3 = (rng: Rng, tier: SkillTier, add: boolean): LengthItem => {
  // Tier 3: two mixed values, one operation (the bigger one is cut for sub).
  const pair = pick(rng, [
    ['m', 'cm'],
    ['dm', 'cm'],
  ] as const);
  const [bigUnit, smallUnit] = pair;
  const mk = (): Mixed => ({
    big: bigUnit === 'm' ? 1 : randInt(rng, 1, 5),
    bigUnit,
    small: randInt(rng, 1, 9),
    smallUnit,
  });
  let m1 = mk();
  let m2 = mk();
  if (add) {
    // R302: the joined piece is at least a fifth of the original, and the
    // joined length still fits the object's true range — redraw the pair
    // while any of these fails.
    const fitsAdd = () =>
      mixedMm(m1) !== mixedMm(m2) &&
      mixedMm(m2) >= mixedMm(m1) / 5 &&
      addFittingObjects(mixedMm(m1), mixedMm(m1) + mixedMm(m2)).length > 0;
    let guard = 0;
    while (!fitsAdd() && guard < 100) {
      m1 = mk();
      m2 = mk();
      guard += 1;
    }
    if (!fitsAdd()) {
      m1 = { big: 2, bigUnit, small: 1, smallUnit };
      m2 = { big: 1, bigUnit, small: 1, smallUnit };
    }
  } else {
    // R301: with big fixed at 1 m, both values are "1 m x cm" and only
    // 1–8 cm is left after the cut. The sub draw widens big to 1–5 and
    // redraws the pair until the cut piece is smaller and the piece left
    // is at least a quarter of the original.
    const mkSub = (): Mixed => ({
      big: randInt(rng, 1, 5),
      bigUnit,
      small: randInt(rng, 1, 9),
      smallUnit,
    });
    const leavesEnough = () =>
      mixedMm(m1) > mixedMm(m2) && mixedMm(m1) - mixedMm(m2) >= mixedMm(m1) / 4;
    m1 = mkSub();
    m2 = mkSub();
    let guard = 0;
    while (!leavesEnough() && guard < 100) {
      m1 = mkSub();
      m2 = mkSub();
      guard += 1;
    }
    if (!leavesEnough()) {
      m1 = { big: 5, bigUnit, small: 9, smallUnit };
      m2 = { big: 1, bigUnit, small: 1, smallUnit };
    }
  }
  const to: LengthUnit = smallUnit;
  const total = (mixedMm(m1) + (add ? 1 : -1) * mixedMm(m2)) / MM_PER_UNIT[to];
  // R297 (4b): the object fits the first length it is drawn at.
  // R301: subtraction only uses objects you can cut.
  // R302: addition only uses objects you can join onto, and the joined
  // length fits the object.
  const item = pickFittingItem(
    rng,
    mixedMm(m1),
    add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
    add ? mixedMm(m1) + mixedMm(m2) : undefined,
  );
  const story = ref(add ? 'lenAddMixedStory' : 'lenSubMixedStory', {
    item,
    a: formatMixed(m1.big, m1.bigUnit, m1.small, m1.smallUnit),
    b: formatMixed(m2.big, m2.bigUnit, m2.small, m2.smallUnit),
  });
  const candidates = dedupeCandidates(
    (['mixed-concat', 'mixed-drop-big', 'unit-factor'] as const).flatMap((bug) => {
      const v = mixedWithBug(bug, m1, to) + (add ? 1 : -1) * mixedWithBug(bug, m2, to);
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
