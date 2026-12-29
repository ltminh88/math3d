// Skills of block 5, shapes and places. An id is kept in the child's save and in the save code:
// it is never renamed or removed once a child has played it.
import { entry, type SkillEntry } from '../../learning/skill-entry';

export const SHAPES_AND_PLACE_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('g1-flat-shapes', 'geometry', []),
  entry('g1-count-shapes', 'geometry', []),
  entry('g1-box-and-cube', 'geometry', []),
  entry('g1-where-is-it', 'geometry', []),
]);
