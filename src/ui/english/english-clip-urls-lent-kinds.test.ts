// A CEC stage borrows two talking kinds from the LOOK workbook: true/false and
// the letter pairs. Their sentences are recorded with the workbook's own, so a
// CEC run has to look there before it falls back to the device's own voice.
import { describe, expect, it } from 'vitest';
import { clipLookupFor, clipUrlsFor, englishClipUrlForBook } from './english-clip-urls';

describe('clips of the kinds a CEC stage borrows', () => {
  const cec = clipLookupFor('cec');

  it('a borrowed sentence plays the recording the workbook has of it', () => {
    for (const text of ["It's red.", 'Which letter goes with A?', 'A is for apple.']) {
      const recorded = englishClipUrlForBook('look-wb', text);
      expect(recorded, text).not.toBeNull();
      expect(clipUrlsFor(cec, text), text).toEqual([recorded]);
    }
  });

  it('a sentence CEC recorded itself still plays its own clip', () => {
    expect(clipUrlsFor(cec, 'This is a cat')?.[0]).toMatch(
      /^\/english-audio\/this-is-a-cat-[0-9a-f]{8}\.mp3$/,
    );
  });
});
