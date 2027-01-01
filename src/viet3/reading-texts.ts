// The texts of each reading stage that is written. They are long, and only the level shows them:
// nothing that the game loads at its start may import this file.
import type { ReadingText } from './reading-text';
import { STAGE1_STORIES } from './stories-stage1';

export const READING_TEXTS: Readonly<Record<number, readonly ReadingText[]>> = {
  1: STAGE1_STORIES,
};
