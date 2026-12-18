import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20 } from './look-ex-own-items-block-1-stages-11-20';
import {
  expectOwnItemSentenceRules,
  expectOwnItemsDrawable,
  expectOwnItemTargets,
} from './look-ex-own-items-test-helpers';

// Own-written targets are a floor: ceil(0.3 × the section's pack-item count).
const TARGETS: Readonly<Record<number, number>> = {
  11: 8,
  12: 8,
  13: 6,
  14: 6,
  15: 7,
  // Stage 16 holds no own-written item: none of its true/false objects is both
  // in its book section and already taught, so no lawful sentence can be written.
  16: 0,
  17: 6,
  18: 6,
  19: 8,
  20: 6,
};

describe('extra-book own-written items, stages 11–20', () => {
  it('each stage holds at least its target, reachable and without repeats', () => {
    expectOwnItemTargets(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20, TARGETS);
  });

  it('every line uses words the stage has taught', () => {
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20);
  });

  it('every entry is drawn on a real script round of its stage', () => {
    expectOwnItemsDrawable(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20, TARGETS);
  });
});
