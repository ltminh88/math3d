// Skills of block 4, add and subtract to one hundred. An id is never renamed once a child
// has played it.
import { entry, type SkillEntry } from '../../learning/skill-entry';

export const ADD_SUBTRACT_100_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('g1-round-tens', 'number', []),
  entry('g1-two-digit-one-digit', 'number', []),
  entry('g1-column-sums', 'number', []),
  entry('g1-word-problems-100', 'word-problem', []),
]);
