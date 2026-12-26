// Own-written extra-book items for stages 1–10, written from the words those stages have
// taught plus everyday glue. No line copies a book sentence: situations, objects and
// questions are the writer's own. Only sentence forms are written, and only where a
// script slot of the stage can draw them: the two Starter stages offer no such slot
// (their sentence boards fall back to word boards, and no true/false object is taught
// yet), so they hold no entries and their targets stay unmet rather than padded with
// word forms the generator already draws.
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_3_6 } from './look-ex-own-items-block-1-stages-3-6';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_7_10 } from './look-ex-own-items-block-1-stages-7-10';
import { LOOK_EX_OWN_ITEMS_THIN_STAGES_4_5 } from './look-ex-own-items-thin-stages';

export const LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10: readonly LookExOwnEntry[] = [
  ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_3_6,
  ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_7_10,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGES_4_5,
];
