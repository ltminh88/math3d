// Own-written items for the thin extra-book stages, gathered from the per-stage files.
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_THIN_EARLY } from './look-ex-own-items-thin-early';
import { LOOK_EX_OWN_ITEMS_THIN_LATE } from './look-ex-own-items-thin-late';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE4_READ } from './look-ex-own-items-thin-stage4-read';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE4_READ_MORE } from './look-ex-own-items-thin-stage4-read-more';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE17_READ } from './look-ex-own-items-thin-stage17-read';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE17_READ_MORE } from './look-ex-own-items-thin-stage17-read-more';
import { LOOK_EX_OWN_ITEMS_THIN_U3 } from './look-ex-own-items-thin-u3';

export const LOOK_EX_OWN_ITEMS_THIN_STAGES: readonly LookExOwnEntry[] = [
  ...LOOK_EX_OWN_ITEMS_THIN_EARLY,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE4_READ,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE4_READ_MORE,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE17_READ,
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE17_READ_MORE,
  ...LOOK_EX_OWN_ITEMS_THIN_U3,
  ...LOOK_EX_OWN_ITEMS_THIN_LATE,
];

export const LOOK_EX_OWN_ITEMS_THIN_STAGE_1 = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter(
  (entry) => entry.stage === 1,
);
export const LOOK_EX_OWN_ITEMS_THIN_STAGES_4_5 = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter(
  (entry) => entry.stage === 4 || entry.stage === 5,
);
export const LOOK_EX_OWN_ITEMS_THIN_STAGES_12_17 = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter(
  (entry) => entry.stage >= 12 && entry.stage <= 17,
);
export const LOOK_EX_OWN_ITEMS_THIN_STAGE_28 = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter(
  (entry) => entry.stage === 28,
);
export const LOOK_EX_OWN_ITEMS_THIN_STAGE_43 = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter(
  (entry) => entry.stage === 43,
);
