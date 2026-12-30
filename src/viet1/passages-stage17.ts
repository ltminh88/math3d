// The animal stories of stage 17, written for this game: two sentences a
// story, animals doing as people do, two questions, the idea of the story
// and its three events in order. No story is retold from a book.
import type { Passage } from './passage';
import { STAGE17_FIRST } from './passages-stage17-first';
import { STAGE17_FOURTH } from './passages-stage17-fourth';
import { STAGE17_SECOND } from './passages-stage17-second';
import { STAGE17_THIRD } from './passages-stage17-third';

export const STAGE17_PASSAGES: readonly Passage[] = [
  ...STAGE17_FIRST,
  ...STAGE17_SECOND,
  ...STAGE17_THIRD,
  ...STAGE17_FOURTH,
];
