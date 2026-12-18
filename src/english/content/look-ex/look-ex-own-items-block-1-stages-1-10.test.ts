import { describe, expect, it } from 'vitest';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10 } from './look-ex-own-items-block-1-stages-1-10';
import {
  expectOwnItemSentenceRules,
  expectOwnItemsDrawable,
  expectOwnItemTargets,
} from './look-ex-own-items-test-helpers';

// Own-written targets are a floor: ceil(0.3 × the section's pack-item count). The two
// Starter stages hold none: no script slot of theirs draws a sentence form (their
// sentence boards fall back to word boards, and no true/false object is taught yet),
// so stages 1 and 2 stay below their floors of 6 and 3 instead of padding with word
// forms the generator already draws.
const TARGETS: Readonly<Record<number, number>> = {
  3: 8,
  4: 6,
  5: 6,
  6: 17,
  7: 7,
  8: 6,
  9: 5,
  10: 7,
};

describe('extra-book own-written items, stages 1–10', () => {
  it('each stage with a sentence slot holds at least its target, reachable, no repeats', () => {
    expectOwnItemTargets(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10, TARGETS);
  });

  it('the Starter stages hold no entries, having no sentence slot to draw them', () => {
    expect(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10.filter((entry) => entry.stage <= 2)).toEqual([]);
  });

  it('every line uses words the stage has taught', () => {
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10);
  });

  it('every entry is drawn on a real script round of its stage', () => {
    expectOwnItemsDrawable(LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10, TARGETS);
  });
});
