import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_3 } from './look-ex-own-items-block-3';
import {
  expectOwnItemSentenceRules,
  expectOwnItemsDrawable,
  expectOwnItemTargets,
} from './look-ex-own-items-test-helpers';

// Own-written targets are a floor: ceil(0.3 × the section's pack-item count).
const TARGETS: Readonly<Record<number, number>> = {
  39: 10,
  40: 8,
  41: 9,
  42: 4,
  43: 7,
  44: 11,
  45: 12,
  46: 5,
  47: 6,
  48: 5,
  49: 7,
  50: 6,
  51: 4,
  52: 5,
  53: 6,
  54: 9,
  55: 6,
  56: 3,
  57: 5,
};

describe('extra-book own-written items, stages 39–57', () => {
  it('each stage holds at least its target, reachable and without repeats', () => {
    expectOwnItemTargets(LOOK_EX_OWN_ITEMS_BLOCK_3, TARGETS);
  });

  it('every line uses words the stage has taught', () => {
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS_BLOCK_3);
  });

  it('every entry is drawn on a real script round of its stage', () => {
    expectOwnItemsDrawable(LOOK_EX_OWN_ITEMS_BLOCK_3, TARGETS);
  });
});
