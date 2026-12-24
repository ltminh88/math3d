// How many shown questions the device remembers per skill: English skills keep more than maths
// skills, through the real recorder.
import { describe, expect, it } from 'vitest';
import type { FactKey } from './fact-key';
import { itemsKeptFor } from './recent-items';
import { createSessionRecorder } from './session-recorder';
import { SKILL_CATALOG } from './skill-catalog';

/** The fingerprints one skill still holds after `asked` different questions in one session. */
function heldAfter(factKey: FactKey, asked: number): readonly number[] {
  const recorder = createSessionRecorder({
    profileId: 'p1',
    levelId: 'english',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => 'id',
  });
  for (let fingerprint = 1; fingerprint <= asked; fingerprint++)
    recorder.recordQuestion({
      factKey,
      ms: 1000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
      seenFingerprint: fingerprint,
    });
  return recorder.finish(true).local[factKey]?.seen ?? [];
}

describe('questions the device remembers per skill', () => {
  it('an English skill holds the last 72, oldest first', () => {
    const held = heldAfter('sk:en-topic-family', 100);
    expect(held).toEqual(Array.from({ length: 72 }, (_, i) => i + 29));
  });

  it('a maths skill and a table fact hold the last 24', () => {
    expect(heldAfter('sk:add-sub-3digit', 100)).toHaveLength(24);
    expect(heldAfter('mul:6x7', 100)).toHaveLength(24);
  });

  it('every skill of the catalogue keeps by its subject', () => {
    for (const { id, family } of SKILL_CATALOG)
      expect(itemsKeptFor(`sk:${id}`), id).toBe(family === 'english' ? 72 : 24);
  });
});
