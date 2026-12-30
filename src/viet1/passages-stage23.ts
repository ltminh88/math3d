// The retelling passages of stage 23, written for this game.
import type { LongPassage } from './long-passage';
import { STAGE23_FIRST } from './passages-stage23-first';
import { STAGE23_FOURTH } from './passages-stage23-fourth';
import { STAGE23_SECOND } from './passages-stage23-second';
import { STAGE23_THIRD } from './passages-stage23-third';

export const STAGE23_PASSAGES: readonly LongPassage[] = [
  ...STAGE23_FIRST,
  ...STAGE23_SECOND,
  ...STAGE23_THIRD,
  ...STAGE23_FOURTH,
];
