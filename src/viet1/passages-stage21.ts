// The home and school passages of stage 21, written for this game.
import type { LongPassage } from './long-passage';
import { STAGE21_FIRST } from './passages-stage21-first';
import { STAGE21_FOURTH } from './passages-stage21-fourth';
import { STAGE21_SECOND } from './passages-stage21-second';
import { STAGE21_THIRD } from './passages-stage21-third';

export const STAGE21_PASSAGES: readonly LongPassage[] = [
  ...STAGE21_FIRST,
  ...STAGE21_SECOND,
  ...STAGE21_THIRD,
  ...STAGE21_FOURTH,
];
