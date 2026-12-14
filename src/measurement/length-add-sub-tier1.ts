// Add/sub generator (boost, Phase 1B): tier 1 — same unit, the operation itself is the lesson.

import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import {
  addFittingObjects,
  LEN_ADD_OBJECTS,
  LEN_CUTABLE_OBJECTS,
  pickFittingItem,
} from './length-add-sub-objects';
import { type LengthItem, lengthItem, plainLadderScene } from './length-scene-types';
import { MM_PER_UNIT } from './length-units';

/** meas-len-add-sub tier 1: same unit, number step. */
export const measLenAddSubTier1 = (rng: Rng, tier: SkillTier, add: boolean): LengthItem => {
  // Same unit, number step: the operation itself is the lesson.
  const unit = pick(rng, ['m', 'dm', 'cm'] as const);
  // A centimetre story starts at 10 cm: no thread a child holds is 2 cm long.
  const min = unit === 'cm' ? 10 : 2;
  const max = unit === 'm' ? 5 : unit === 'cm' ? 20 : 9;
  const per = MM_PER_UNIT[unit];
  let a = randInt(rng, min, max);
  // R301: a subtraction leaves at least a quarter of the original.
  // R302: the joined piece is at least a fifth of the original.
  // A joined piece is at least 50 mm and a cut piece at least 30 mm —
  // nobody joins or cuts a 1 cm scrap of thread.
  const joinLo = Math.max(Math.ceil(50 / per), Math.ceil(a / 5));
  const cutLo = Math.ceil(30 / per);
  let b = add
    ? randInt(rng, joinLo, max)
    : randInt(rng, cutLo, Math.max(cutLo, Math.floor((3 * a) / 4)));
  if (add) {
    // R302: the joined length still fits the object's true range —
    // redraw while no add object fits both the start and the total.
    let guard = 0;
    while (addFittingObjects(a * per, (a + b) * per).length === 0 && guard < 100) {
      a = randInt(rng, min, max);
      b = randInt(rng, Math.max(Math.ceil(50 / per), Math.ceil(a / 5)), max);
      guard += 1;
    }
    if (addFittingObjects(a * per, (a + b) * per).length === 0) {
      a = min;
      b = unit === 'cm' ? 5 : 1;
    }
  }
  const answer = add ? a + b : a - b;
  // R297 (4b): the object fits the length it is drawn at.
  // R301: subtraction only uses objects you can cut.
  // R302: addition only uses objects you can join onto, and the joined
  // length fits the object.
  const item = pickFittingItem(
    rng,
    a * per,
    add ? LEN_ADD_OBJECTS : LEN_CUTABLE_OBJECTS,
    add ? (a + b) * per : undefined,
  );
  const story = ref(add ? 'lenAddStory' : 'lenSubStory', {
    item,
    a,
    ua: unit,
    b,
    ub: unit,
  });
  return lengthItem(
    reasoningItem('meas-len-add-sub', tier, story, [
      numberStep(ref(add ? 'lenAskTotal' : 'lenAskLeft', { to: unit }), answer),
    ]),
    plainLadderScene(),
  );
};
