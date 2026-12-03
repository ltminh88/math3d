import { afterEach, describe, expect, it } from 'vitest';
import { rosterIdentity, TEST_STAND_IN_NICKNAMES } from './roster-identities';

describe('roster identities in test builds', () => {
  afterEach(() => {
    globalThis.__ROSTER_NICKNAMES__ = undefined;
  });

  it('a test build shows stand-in names even when no test set them', () => {
    globalThis.__ROSTER_NICKNAMES__ = undefined;
    expect(rosterIdentity('grade3').nickname).toBe(TEST_STAND_IN_NICKNAMES.grade3);
    expect(rosterIdentity('grade1').nickname).toBe(TEST_STAND_IN_NICKNAMES.grade1);
  });

  it("a test's own stand-in wins, the other child keeps the default stand-in", () => {
    globalThis.__ROSTER_NICKNAMES__ = { grade1: 'Bé Thử' };
    expect(rosterIdentity('grade1').nickname).toBe('Bé Thử');
    expect(rosterIdentity('grade3').nickname).toBe(TEST_STAND_IN_NICKNAMES.grade3);
  });

  it('the stand-ins keep the character of each slot', () => {
    expect(rosterIdentity('grade3').avatarId).toBe('boy');
    expect(rosterIdentity('grade1').avatarId).toBe('girl');
  });
});
