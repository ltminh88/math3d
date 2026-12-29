// Stages 7 to 12 and the skills each one asks. A stage's number is its place in the child's saved
// stars, so it never changes its meaning.
import type { Grade1Stage } from '../grade1-stages';

export const WITHIN_TEN_STAGES: readonly Grade1Stage[] = [
  { stage: 7, skills: ['g1-join-groups'] },
  { stage: 8, skills: ['g1-add-within-10'] },
  { stage: 9, skills: ['g1-take-some-away'] },
  { stage: 10, skills: ['g1-take-within-10'] },
  { stage: 11, skills: ['g1-compare-sums', 'g1-match-sums', 'g1-two-signs'] },
  { stage: 12, skills: ['g1-picture-story'] },
];
