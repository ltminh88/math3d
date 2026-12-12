// Add/sub generator (boost, Phase 1B): word problems that add or subtract
// lengths. Bug values come from the catalogue per part, then combine with the
// operation — so a bug and its value can never drift apart.

import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { measLenAddSubTier1 } from './length-add-sub-tier1';
import { measLenAddSubTier2 } from './length-add-sub-tier2';
import { measLenAddSubTier3 } from './length-add-sub-tier3';
import { pickLengthForm } from './length-forms';
import type { LengthItem } from './length-scene-types';
import { lenUnitExprForm } from './length-unit-expr-generators';

export { addSubObjectFits, isCuttableAddSubObject } from './length-add-sub-objects';

/** meas-len-add-sub: word problems that add or subtract lengths. */
export const measLenAddSub = (rng: Rng, tier: SkillTier, _ladder: number): LengthItem => {
  // Math plan Phase 5: one form draw per call (the draw itself shifts the
  // draws after it by one; pinned seeds are regenerated in the same PR).
  if (pickLengthForm(rng, tier, 'meas-len-add-sub') === 'unit-expr')
    return lenUnitExprForm(rng, tier);
  const add = rng() < 0.5;
  if (tier === 1) return measLenAddSubTier1(rng, tier, add);
  if (tier === 2) return measLenAddSubTier2(rng, tier, add);
  return measLenAddSubTier3(rng, tier, add);
};
