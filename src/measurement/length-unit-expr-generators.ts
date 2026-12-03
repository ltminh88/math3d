// Length expressions with units (Math plan Phase 5): the `unit-expr` form of
// `meas-len-add-sub` — two operations in one unit, two number steps. The mm
// variant (a thread) adds then subtracts (multiples of 50, total ≤ 1 000, D1);
// the cm variant joins two ropes then adds (each rope ≥ 10 cm, total ≤ 100,
// so the numbers stay child-sized). Both steps are plain numbers — no choice
// options — so the form never offers a forced bug (Phase 5B falls back to the
// last draw).
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import { type LengthItem, lengthItem, plainLadderScene } from './length-scene-types';

export const lenUnitExprForm = (rng: Rng, tier: SkillTier): LengthItem => {
  const mm = rng() < 0.5;
  if (mm) {
    const a = 50 * randInt(rng, 1, 9);
    const b = 50 * randInt(rng, 1, Math.max(1, Math.floor((900 - a) / 50)));
    const c = 50 * randInt(rng, 1, Math.max(1, Math.floor((a + b - 50) / 50)));
    const story = ref('lenUnitExprMm', { a, b, c });
    const steps = [
      // R295 (S4): the question spells the unit out ("mi-li-mét"); {u} stays
      // the abbreviation for the English text.
      numberStep(ref('askLenExprTotal', { u: 'mm', uw: 'mi-li-mét' }), a + b),
      numberStep(ref('askLenExprLeft', { u: 'mm', uw: 'mi-li-mét' }), a + b - c),
    ];
    return lengthItem(reasoningItem('meas-len-add-sub', tier, story, steps), plainLadderScene());
  }
  // R295 (B2): a is at least 10 cm — there is no 1 cm rope — and the story
  // joins two ropes instead of "doubling" one (folding a rope halves it).
  const a = randInt(rng, 10, 40);
  const b = randInt(rng, 1, Math.max(1, 100 - 2 * a));
  const story = ref('lenUnitExprCm', { a, b });
  const steps = [
    numberStep(ref('askLenExprTwo', { a }), 2 * a),
    numberStep(ref('askLenExprSum', { b }), 2 * a + b),
  ];
  return lengthItem(reasoningItem('meas-len-add-sub', tier, story, steps), plainLadderScene());
};
