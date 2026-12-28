// Skills of block 6, length and time. An id is kept in the child's save and in the save code: it is
// never renamed or removed once a child has played it.
import { entry, type SkillEntry } from '../../learning/skill-entry';

export const LENGTH_AND_TIME_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('g1-longer-shorter', 'measurement', []),
  entry('g1-measure-cm', 'measurement', []),
  entry('g1-hours-on-the-clock', 'time', []),
  entry('g1-days-of-the-week', 'time', []),
]);
