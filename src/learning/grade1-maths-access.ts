// Who may play grade-1 maths. content-access.ts keeps speaking of the big map's maths and the
// English books alone: its table answers for levels with a gate, and this one has none.
import type { LearnerKind } from '../store/save-schema';

/** The level that holds every grade-1 maths stage. */
export const GRADE1_MATHS_LEVEL = 'math1';

export const grade1MathsAllowed = (learner: LearnerKind): boolean => learner === 'grade1';
