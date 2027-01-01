// Who may play grade-3 Vietnamese. content-access.ts keeps speaking of the big map's maths and the
// English books alone: its table answers for levels with a gate, and this one has none.
import type { LearnerKind } from '../store/save-schema';

/** The level that holds every grade-3 Vietnamese stage. */
export const VIET3_LEVEL = 'viet3';

export const viet3Allowed = (learner: LearnerKind): boolean => learner === 'grade3';
