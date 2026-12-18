// What each child may open. A plain table: opening more content for a child is a change to
// ACCESS alone. Math covers every level that is not an English book's level (the bridge, the
// math islands, daily math items); an English book's level opens when its book is listed.
import { ENGLISH_BOOKS } from '../english/english-books';
import type { EnglishBookId } from '../english/english-types';
import type { LearnerKind } from '../store/save-schema';

export interface ContentAccess {
  readonly math: boolean;
  readonly books: readonly EnglishBookId[];
}

const ACCESS: Readonly<Record<LearnerKind, ContentAccess>> = {
  grade3: { math: true, books: ['cec', 'look', 'look-wb', 'look-ex'] },
  grade1: { math: false, books: ['cec'] },
};

export function contentAccessFor(learner: LearnerKind): ContentAccess {
  return ACCESS[learner];
}

export function englishBookAllowed(learner: LearnerKind, book: EnglishBookId): boolean {
  return ACCESS[learner].books.includes(book);
}

export function levelAllowed(learner: LearnerKind, levelId: string): boolean {
  const book = Object.values(ENGLISH_BOOKS).find((b) => b.levelId === levelId);
  return book ? englishBookAllowed(learner, book.id) : ACCESS[learner].math;
}
