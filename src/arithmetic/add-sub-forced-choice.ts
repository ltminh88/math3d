// Forced bug-choice draw (boost, Phase 5B): the pair is drawn from the
// given ladder step until the forced bug applies (bounded retries); the
// forced bug's value is the first wrong option. The 8 catalogue bugs at
// their canonical ladders always apply within a few draws — the forced-draw
// test pins that for every bug. If the bug never applies (a bug outside the
// catalogue, or the wrong ladder), the item falls back to the pair as drawn.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { type AddSubBug, type AddSubOp, bugsFor } from './add-sub-bug-catalogue';
import { type Ladder, pickLadderPair } from './add-sub-pair-pickers';
import { arithmeticItem, numberChoiceStepCapped, ref } from './arithmetic-distractors';

const FORCED_TRIES = 200;

const correctOf = (a: number, b: number, op: AddSubOp): number => (op === '+' ? a + b : a - b);

export const bugChoiceForced =
  (skillId: string, cap: number, bug: AddSubBug, ladder: Ladder): ReasoningGenerator =>
  (rng: Rng, tier: SkillTier) => {
    let op: AddSubOp = rng() < 0.5 ? '+' : '−';
    let [a, b] = pickLadderPair(rng, op, ladder, cap);
    for (let t = 0; t < FORCED_TRIES; t++) {
      if (bugsFor(a, b, op).some((f) => f.bug === bug && f.value <= cap)) break;
      op = rng() < 0.5 ? '+' : '−';
      [a, b] = pickLadderPair(rng, op, ladder, cap);
    }
    const bugs = bugsFor(a, b, op).filter((f) => f.value <= cap);
    const forced = bugs.find((f) => f.bug === bug);
    const candidates = [
      ...(forced ? [forced] : []),
      ...bugs.filter((f) => f.bug !== bug).slice(0, 2),
    ].map((f) => ({ value: f.value, misconception: f.bug }));
    const correct = correctOf(a, b, op);
    return arithmeticItem(skillId, tier, ref(op === '+' ? 'addCalc' : 'subCalc', { a, b }), [
      numberChoiceStepCapped(rng, ref('askChooseResult'), correct, candidates, cap),
    ]);
  };
