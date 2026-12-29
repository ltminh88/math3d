// Stages 1 to 6 and the skills each one asks. A stage's number is its place in the child's saved
// stars, so it never changes its meaning.
import type { Grade1Stage } from '../grade1-stages';

export const NUMBERS_TO_TEN_STAGES: readonly Grade1Stage[] = [
  { stage: 1, skills: ['g1-count-to-5'] },
  { stage: 2, skills: ['g1-count-to-10'] },
  { stage: 3, skills: ['g1-more-less'] },
  { stage: 4, skills: ['g1-signs', 'g1-greatest-least'] },
  { stage: 5, skills: ['g1-how-many-and'] },
  { stage: 6, skills: ['g1-number-sequence'] },
];
