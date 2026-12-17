import { describe, expect, it } from 'vitest';
import { LEVEL_GATES } from '../config/level-gate-config';
import { contentAccessFor, englishBookAllowed, levelAllowed } from './content-access';

describe('contentAccessFor', () => {
  it('grade3 sees math and every English book', () => {
    expect(contentAccessFor('grade3')).toEqual({
      math: true,
      books: ['cec', 'look', 'look-wb', 'look-ex'],
    });
  });

  it('grade1 sees only the CEC book, no math', () => {
    expect(contentAccessFor('grade1')).toEqual({ math: false, books: ['cec'] });
  });
});

describe('levelAllowed', () => {
  const MATH_LEVELS = LEVEL_GATES.map((g) => g.levelId).filter(
    (id) => id !== 'island' && id !== 'look' && id !== 'look-wb',
  );

  it('grade3 may enter every level gate', () => {
    for (const gate of LEVEL_GATES) expect(levelAllowed('grade3', gate.levelId)).toBe(true);
    expect(levelAllowed('grade3', 'bridge')).toBe(true);
  });

  it('grade1 may enter only the CEC island', () => {
    expect(levelAllowed('grade1', 'island')).toBe(true);
    expect(levelAllowed('grade1', 'look')).toBe(false);
    expect(levelAllowed('grade1', 'look-wb')).toBe(false);
    expect(MATH_LEVELS.length).toBeGreaterThan(5);
    for (const id of MATH_LEVELS) expect(levelAllowed('grade1', id)).toBe(false);
    expect(levelAllowed('grade1', 'bridge')).toBe(false);
  });
});

describe('englishBookAllowed', () => {
  it('follows the book list', () => {
    expect(englishBookAllowed('grade3', 'look')).toBe(true);
    expect(englishBookAllowed('grade1', 'cec')).toBe(true);
    expect(englishBookAllowed('grade1', 'look')).toBe(false);
    expect(englishBookAllowed('grade3', 'look-wb')).toBe(true);
    expect(englishBookAllowed('grade1', 'look-wb')).toBe(false);
  });

  it('grade3 may open the extra book, grade1 may not', () => {
    expect(englishBookAllowed('grade3', 'look-ex')).toBe(true);
    expect(englishBookAllowed('grade1', 'look-ex')).toBe(false);
    expect(levelAllowed('grade3', 'look-ex')).toBe(true);
    expect(levelAllowed('grade1', 'look-ex')).toBe(false);
  });
});
