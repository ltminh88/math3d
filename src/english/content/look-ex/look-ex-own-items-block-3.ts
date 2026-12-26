// Own-written extra-book items for stages 39–57, gathered from the block's files:
// clothes (39–42), food (43–47), then the beach and activities (48–57).
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_BLOCK_3_BEACH_ACTIVITIES } from './look-ex-own-items-block-3-beach-activities';
import { LOOK_EX_OWN_ITEMS_BLOCK_3_CLOTHES } from './look-ex-own-items-block-3-clothes';
import { LOOK_EX_OWN_ITEMS_BLOCK_3_FOOD } from './look-ex-own-items-block-3-food';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE_43 } from './look-ex-own-items-thin-stages';

export const LOOK_EX_OWN_ITEMS_BLOCK_3: readonly LookExOwnEntry[] = [
  ...LOOK_EX_OWN_ITEMS_BLOCK_3_CLOTHES,
  ...LOOK_EX_OWN_ITEMS_BLOCK_3_FOOD,
  ...LOOK_EX_OWN_ITEMS_BLOCK_3_BEACH_ACTIVITIES,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE_43,
];
