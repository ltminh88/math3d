import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS } from './look-ex-own-items';
import { LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_25_31 } from './look-ex-own-items-block-2-stages-25-31';
import { LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_32_38 } from './look-ex-own-items-block-2-stages-32-38';
import {
  expectOwnItemSentenceRules,
  expectOwnItemsDrawable,
  expectOwnItemTargets,
} from './look-ex-own-items-test-helpers';

const ENTRIES = [
  ...LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_25_31,
  ...LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_32_38,
];

// Own-written targets are a floor: ceil(0.3 × the section's pack-item count).
const TARGETS: Readonly<Record<number, number>> = {
  25: 5,
  26: 6,
  27: 3,
  28: 7,
  29: 6,
  30: 12,
  31: 10,
  32: 11,
  33: 7,
  34: 8,
  35: 4,
  36: 5,
  37: 5,
  38: 5,
};

describe('extra-book own-written items, stages 25–38', () => {
  it('each stage holds at least its target, reachable and without repeats', () => {
    expectOwnItemTargets(ENTRIES, TARGETS);
  });

  // Run over every own-written entry so a line repeated across the block files is caught.
  it('every line uses words the stage has taught', () => {
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS);
  });

  it('every entry is drawn on a real script round of its stage', () => {
    expectOwnItemsDrawable(ENTRIES, TARGETS);
  });
});
