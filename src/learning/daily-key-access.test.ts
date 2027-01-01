// Which keys may stand in the daily set: a skill only a newer version knows never does,
// whatever the child's access, or the run would break drawing it.
import { describe, expect, it } from 'vitest';
import { contentAccessFor } from './content-access';
import { keyAllowed } from './daily-key-access';
import type { FactKey } from './fact-key';
import { SKILL_CATALOG } from './skill-catalog';

describe('keyAllowed', () => {
  it('refuses a skill this version does not know, in every access', () => {
    const strange = 'sk:from-a-newer-version' as FactKey;
    expect(keyAllowed(strange, undefined, true, true)).toBe(false);
    expect(keyAllowed(strange, contentAccessFor('grade3'), true, true)).toBe(false);
    expect(keyAllowed(strange, contentAccessFor('grade1'), true, true)).toBe(false);
  });

  it('keeps every skill in the catalog as it was for the grade-3 child', () => {
    for (const { id, family } of SKILL_CATALOG) {
      const key = `sk:${id}` as FactKey;
      const allowed = keyAllowed(key, contentAccessFor('grade3'), true, true);
      expect(allowed, `${id} (${family})`).toBe(true);
    }
  });
});
