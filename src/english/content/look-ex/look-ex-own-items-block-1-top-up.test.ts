import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10 } from './look-ex-own-items-block-1-stages-1-10';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20 } from './look-ex-own-items-block-1-stages-11-20';
import { expectOwnItemTargets } from './look-ex-own-items-test-helpers';

// Four sections hold one more pack item than their targets were set from, so
// their own-written floors rise by one each: ceil(0.3 × the section count).
const TARGETS: Readonly<Record<number, number>> = { 9: 6, 14: 7, 19: 9, 20: 7 };

describe('extra-book own-written items, topped-up stages', () => {
  it('stages 9, 14, 19 and 20 hold at least their raised targets', () => {
    const entries = [
      ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10,
      ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20,
    ].filter((entry) => [9, 14, 19, 20].includes(entry.stage));
    expectOwnItemTargets(entries, TARGETS);
  });
});
