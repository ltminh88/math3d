// Stage 1, "Truyện ngắn": short stories, each with a small trouble that is put right. Every story
// and every question is our own.
import type { ReadingText } from './reading-text';
import { STORIES_AFTER_LESSONS } from './stories-stage1-after-lessons';
import { STORIES_AROUND_THE_CORNER } from './stories-stage1-around-the-corner';
import { STORIES_AT_HOME } from './stories-stage1-at-home';
import { STORIES_IN_CLASS } from './stories-stage1-in-class';
import { STORIES_OUTDOORS } from './stories-stage1-outdoors';
import { STORIES_WITH_GRANDPARENTS } from './stories-stage1-with-grandparents';

export const STAGE1_STORIES: readonly ReadingText[] = [
  ...STORIES_AT_HOME,
  ...STORIES_WITH_GRANDPARENTS,
  ...STORIES_IN_CLASS,
  ...STORIES_AFTER_LESSONS,
  ...STORIES_AROUND_THE_CORNER,
  ...STORIES_OUTDOORS,
];
