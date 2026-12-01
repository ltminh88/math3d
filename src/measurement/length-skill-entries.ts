// Length skill entries (boost, Phase 1B): the `meas-len-*` ladder over m/dm/cm/mm.
// KNTT frame: m, dm are grade-2 content reviewed in T1 B7; mm in T1 B30.
// Math plan Phase 5 (M4) relinks the ladder to B30 only — B7 has no
// length-conversion exercises, and B35/B79 reach B30 through `mixOf`.
// `meas-ruler-read` stays at B7 (M4), so B7 keeps the ruler skill.
// The ladder gates the content by tier: m<->mm from L2.

import type { SkillEntry } from '../learning/skill-entry';
import { entry, t1 } from '../learning/skill-entry';

export const LENGTH_SKILL_ENTRIES: readonly SkillEntry[] = [
  entry('meas-len-ladder', 'measurement', [t1(30)]),
  entry('meas-len-convert', 'measurement', [t1(30)]),
  entry('meas-len-convert-far', 'measurement', [t1(30)]),
  entry('meas-len-compare', 'measurement', [t1(30)]),
  entry('meas-len-order', 'measurement', [t1(30)]),
  entry('meas-len-choose-unit', 'measurement', [t1(30)]),
  entry('meas-len-mixed', 'measurement', [t1(30)]),
  entry('meas-len-add-sub', 'measurement', [t1(30)]),
];
