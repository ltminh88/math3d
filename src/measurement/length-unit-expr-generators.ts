// Length expressions with units (Math plan Phase 5): the `unit-expr` form of
// `meas-len-add-sub` — two operations in one unit, two number steps. The mm
// variant (a thread) adds then subtracts (multiples of 10, a thread of
// 100–200 mm, a joined piece of at least 50 mm, a cut piece of at least
// 30 mm, the whole within 300 mm);
// the cm variant joins two ropes then adds (each rope ≥ 10 cm, the joined
// piece ≥ 10 cm, total ≤ 100, so the numbers stay child-sized). Both steps
// are plain numbers — no choice options — so the form never offers a forced
// bug (Phase 5B falls back to the last draw).
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import { type LengthItem, lengthItem, plainLadderScene } from './length-scene-types';

export const lenUnitExprForm = (rng: Rng, tier: SkillTier): LengthItem => {
  const mm = rng() < 0.5;
  if (mm) {
    // A real thread: at least 100 mm to start, a joined piece of at least
    // 50 mm and a cut piece of at least 30 mm, the whole within ~300 mm.
    const a = 10 * randInt(rng, 10, 20);
    const b = 10 * randInt(rng, 5, Math.max(5, Math.floor((300 - a) / 10)));
    // The piece left is at least a quarter of the whole thread.
    const cMax = Math.min(Math.floor((a + b) / 10) - 1, Math.floor((3 * (a + b)) / 40));
    let c = 10 * randInt(rng, 3, Math.max(3, cMax));
    // Cutting off exactly the piece just joined is meaningless.
    if (c === b) c = c > 30 ? c - 10 : c + 10;
    const story = ref('lenUnitExprMm', { a, b, c });
    const steps = [
      numberStep(ref('askLenExprThreadTotal'), a + b),
      numberStep(ref('askLenExprLeft', { u: 'mm', uw: 'mi-li-mét' }), a + b - c),
    ];
    return lengthItem(reasoningItem('meas-len-add-sub', tier, story, steps), plainLadderScene());
  }
  // R295 (B2): a is at least 10 cm — there is no 1 cm rope — and the story
  // joins two ropes instead of "doubling" one (folding a rope halves it).
  // R297: the joined piece is at least 10 cm too (no 1 cm piece), and a is
  // tightened so 2a + b ≤ 100.
  const b = randInt(rng, 10, 30);
  const a = randInt(rng, 10, Math.min(40, Math.floor((100 - b) / 2)));
  const story = ref('lenUnitExprCm', { a, b });
  const steps = [
    numberStep(ref('askLenExprTwo', { a }), 2 * a),
    numberStep(ref('askLenExprSum', { b }), 2 * a + b),
  ];
  return lengthItem(reasoningItem('meas-len-add-sub', tier, story, steps), plainLadderScene());
};
