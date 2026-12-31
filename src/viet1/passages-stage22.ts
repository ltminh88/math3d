// The nature passages of stage 22, written for this game.
import type { LongPassage } from './long-passage';
import { STAGE22_FIRST } from './passages-stage22-first';
import { STAGE22_FOURTH } from './passages-stage22-fourth';
import { STAGE22_SECOND } from './passages-stage22-second';
import { STAGE22_THIRD } from './passages-stage22-third';

export const STAGE22_PASSAGES: readonly LongPassage[] = [
  ...STAGE22_FIRST,
  ...STAGE22_SECOND,
  ...STAGE22_THIRD,
  ...STAGE22_FOURTH,
];
