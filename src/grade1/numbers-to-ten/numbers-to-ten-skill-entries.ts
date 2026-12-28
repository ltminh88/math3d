// Skills of block 1, numbers to ten. An id is kept in the child's save and in the save code: it is
// never renamed or removed once a child has played it. Grade 1 follows a book of its own, so an
// entry names no lesson of the grade-3 book.
import { entry, type SkillEntry } from '../../learning/skill-entry';

export const NUMBERS_TO_TEN_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('g1-count-to-5', 'number', []),
  entry('g1-count-to-10', 'number', []),
  entry('g1-more-less', 'number', []),
  entry('g1-signs', 'number', []),
  entry('g1-how-many-and', 'number', []),
  entry('g1-number-sequence', 'number', []),
]);
