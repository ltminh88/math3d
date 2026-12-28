// Skills of block 2, adding and taking away within ten. An id is kept in the child's save and in
// the save code: it is never renamed or removed once a child has played it.
import { entry, type SkillEntry } from '../../learning/skill-entry';

export const WITHIN_TEN_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('g1-join-groups', 'arithmetic', []),
  entry('g1-add-within-10', 'arithmetic', []),
  entry('g1-take-some-away', 'word-problem', []),
  entry('g1-take-within-10', 'arithmetic', []),
  entry('g1-compare-sums', 'arithmetic', []),
  entry('g1-match-sums', 'arithmetic', []),
  entry('g1-picture-story', 'word-problem', []),
]);
