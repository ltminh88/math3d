import { describe, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_2 } from './look-ex-own-items-block-2';
import {
  expectOwnItemSentenceRules,
  expectOwnItemsDrawable,
  expectOwnItemTargets,
} from './look-ex-own-items-test-helpers';

// Own-written targets are a floor: ceil(0.3 × the section's pack-item count).
const TARGETS: Readonly<Record<number, number>> = { 21: 13, 22: 5, 23: 11, 24: 7 };

describe('extra-book own-written items, stages 21–24', () => {
  it('each stage holds at least its target, reachable and without repeats', () => {
    expectOwnItemTargets(LOOK_EX_OWN_ITEMS_BLOCK_2, TARGETS);
  });

  it('every line uses words the stage has taught', () => {
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS_BLOCK_2);
  });

  it('every entry is drawn on a real script round of its stage', () => {
    expectOwnItemsDrawable(LOOK_EX_OWN_ITEMS_BLOCK_2, TARGETS);
  });
});
