// The passages of stage 19, "Nhìn quanh em", written for this game: two
// sentences about what a child sees, two questions, and what the passage
// says in other words.
import type { Passage } from './passage';
import { STAGE19_FIRST } from './passages-stage19-first';
import { STAGE19_FOURTH } from './passages-stage19-fourth';
import { STAGE19_SECOND } from './passages-stage19-second';
import { STAGE19_THIRD } from './passages-stage19-third';

export const STAGE19_PASSAGES: readonly Passage[] = [
  ...STAGE19_FIRST,
  ...STAGE19_SECOND,
  ...STAGE19_THIRD,
  ...STAGE19_FOURTH,
];
