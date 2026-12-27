import { describe, expect, it } from 'vitest';
import { LEVEL_GATES } from '../config/level-gate-config';
import { contentAccessFor } from './content-access';
import { GRADE1_MATHS_LEVEL, grade1MathsAllowed } from './grade1-maths-access';

describe('who may play grade-1 maths', () => {
  it('opens it for the grade-1 child only', () => {
    expect(grade1MathsAllowed('grade1')).toBe(true);
    expect(grade1MathsAllowed('grade3')).toBe(false);
  });

  it('leaves the big map closed to the grade-1 child', () => {
    expect(contentAccessFor('grade1').math).toBe(false);
    expect(LEVEL_GATES.map((gate) => gate.levelId)).not.toContain(GRADE1_MATHS_LEVEL);
  });
});
