// Every own-written extra-book item, gathered from the per-block files. A block adds
// its file here and nowhere else in the shared path.
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10 } from './look-ex-own-items-block-1-stages-1-10';
import { LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20 } from './look-ex-own-items-block-1-stages-11-20';
import { LOOK_EX_OWN_ITEMS_BLOCK_2 } from './look-ex-own-items-block-2';
import { LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_25_31 } from './look-ex-own-items-block-2-stages-25-31';
import { LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_32_38 } from './look-ex-own-items-block-2-stages-32-38';
import { LOOK_EX_OWN_ITEMS_BLOCK_3 } from './look-ex-own-items-block-3';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE_1 } from './look-ex-own-items-thin-stages';

export const LOOK_EX_OWN_ITEMS: readonly LookExOwnEntry[] = [
  ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_1_10,
  ...LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_20,
  ...LOOK_EX_OWN_ITEMS_BLOCK_2,
  ...LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_25_31,
  ...LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_32_38,
  ...LOOK_EX_OWN_ITEMS_BLOCK_3,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE_1,
];
