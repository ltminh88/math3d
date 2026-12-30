// Who may play grade-1 Vietnamese. content-access.ts keeps speaking of the big map's maths and
// the English books alone: its table answers for levels with a gate, and this one has none.
import type { LearnerKind } from '../store/save-schema';

/** The level that will hold every grade-1 Vietnamese stage. */
export const VIET1_LEVEL = 'viet1';

export const viet1Allowed = (learner: LearnerKind): boolean => learner === 'grade1';
