// Length expressions with units (Math plan Phase 5): the `unit-expr` form of
// `meas-len-add-sub` — two operations in one unit, two number steps. The mm
// variant adds then subtracts (multiples of 50, total ≤ 1 000, D1); the cm
// variant doubles then adds (total ≤ 100, so the numbers stay child-sized).
// Both steps are plain numbers — no choice options — so the form never
// offers a forced bug (Phase 5B falls back to the last draw).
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
      numberStep(ref('askLenExprTotal', { u: 'mm' }), a + b),
      numberStep(ref('askLenExprLeft', { u: 'mm' }), a + b - c),
    ];
    return lengthItem(
      reasoningItem('meas-len-add-sub', tier, story, steps),
      plainLadderScene(),
    );
  }
  const a = randInt(rng, 1, 40);
  const b = randInt(rng, 1, Math.max(1, 100 - 2 * a));
  const story = ref('lenUnitExprCm', { a, b });
  const steps = [
    numberStep(ref('askLenExprDouble', { a }), 2 * a),
    numberStep(ref('askLenExprSum', { b }), 2 * a + b),
  ];
  return lengthItem(reasoningItem('meas-len-add-sub', tier, story, steps), plainLadderScene());
};
