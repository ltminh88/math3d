import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10 } from './look-ex-own-items-block-1-stages-1-10';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20 } from './look-ex-own-items-block-1-stages-11-20';
import { expectOwnItemTargets } from './look-ex-own-items-test-helpers';

// Floors for stages 9, 14, 19 and 20 at ceil(0.3 × N) of their final section
// counts (N = 17, 22, 28 and 23); the block tests keep the assigned targets.
const TARGETS: Readonly<Record<number, number>> = { 9: 6, 14: 7, 19: 9, 20: 7 };

describe('extra-book own-written items, stages 9, 14, 19 and 20', () => {
  it('reach 30% of their final section counts', () => {
    const entries = [
      ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10,
      ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20,
    ].filter((entry) => [9, 14, 19, 20].includes(entry.stage));
    expectOwnItemTargets(entries, TARGETS);
  });
});
