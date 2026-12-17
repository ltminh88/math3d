// Every own-written extra-book item, gathered from the per-block files. A block lane adds
// its file here and nowhere else in the shared path.
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_BLOCK_2 } from './look-ex-own-items-block-2';

export const LOOK_EX_OWN_ITEMS: readonly LookExOwnEntry[] = [...LOOK_EX_OWN_ITEMS_BLOCK_2];
