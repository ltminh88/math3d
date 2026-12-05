// Map by book (Phase 5): Look-only words and skeletons resolve to look/,
// CEC-only words resolve to the CEC clip, shared words resolve to the same
// CEC clip in both books, unknown text resolves to null in both. A spoken
// text the map does not list plays its listed parts back to back.
import { describe, expect, it } from 'vitest';
import {
  clipLookupFor,
  clipUrlsFor,
  englishClipUrlAny,
  englishClipUrlForBook,
} from './english-clip-urls';

describe('englishClipUrlForBook', () => {
  it('resolves Look-only words to the look/ directory', () => {
    expect(englishClipUrlForBook('look', 'artist')).toMatch(
      /^\/english-audio\/look\/artist-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('cec', 'artist')).toBeNull();
  });

  it('the LOOK workbook reads the Look clips', () => {
    expect(englishClipUrlForBook('look-wb', 'artist')).toBe(
      englishClipUrlForBook('look', 'artist'),
    );
    expect(englishClipUrlForBook('look-wb', 'artist')).not.toBeNull();
  });

  it('resolves Look skeletons to the look/ directory', () => {
    // The skeleton's spoken text is the blanked word itself ("c_t" — the
    // letter-pick round speaks item.prompt, see speakTextFor); the file
    // name slugifies the underscore to a hyphen.
    expect(englishClipUrlForBook('look', 'c_t')).toMatch(
      /^\/english-audio\/look\/c-t-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('cec', 'c_t')).toBeNull();
  });

  it('resolves CEC-only words to the CEC clip', () => {
    expect(englishClipUrlForBook('cec', 'elephant')).toMatch(
      /^\/english-audio\/elephant-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('look', 'elephant')).toBeNull();
  });

  it('resolves shared words to the same CEC clip in both books', () => {
    const cec = englishClipUrlForBook('cec', 'cat');
    expect(cec).toMatch(/^\/english-audio\/cat-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlForBook('look', 'cat')).toBe(cec);
  });

  it('returns null for text in neither map', () => {
    expect(englishClipUrlForBook('cec', 'no-such-word-zzz')).toBeNull();
    expect(englishClipUrlForBook('look', 'no-such-word-zzz')).toBeNull();
  });
});

// Either map (R180): the daily speaker looks in both maps, so a Look-only
// word, a CEC-only word and a shared word all resolve, unknown text is null.
describe('englishClipUrlAny', () => {
  it('resolves Look-only, CEC-only and shared words', () => {
    expect(englishClipUrlAny('artist')).toMatch(/^\/english-audio\/look\/artist-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlAny('elephant')).toMatch(/^\/english-audio\/elephant-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlAny('cat')).toBe(englishClipUrlForBook('cec', 'cat'));
    expect(englishClipUrlAny('no-such-word-zzz')).toBeNull();
  });
});

describe('clipUrlsFor', () => {
  const look = clipLookupFor('look');

  it('a listed text plays its own clip', () => {
    expect(clipUrlsFor(look, 'bread')).toEqual([englishClipUrlForBook('look', 'bread')]);
  });

  it('a match board word list plays each word in order', () => {
    expect(clipUrlsFor(look, 'candy, bread, banana')).toEqual(
      ['candy', 'bread', 'banana'].map((w) => englishClipUrlForBook('look', w)),
    );
  });

  it('a story read as one plays its sentences in order', () => {
    const lines = ['I take a bath.', 'I go to bed.'];
    expect(clipUrlsFor(look, lines.join(' '))).toEqual(
      lines.map((l) => englishClipUrlForBook('look-wb', l)),
    );
  });

  it('a trace letter in either case plays the CEC letter-name clip in both books', () => {
    const x = englishClipUrlForBook('cec', 'x');
    expect(x).not.toBeNull();
    expect(clipUrlsFor(look, 'x')).toEqual([x]);
    expect(clipUrlsFor(clipLookupFor('cec'), 'X')).toEqual([x]);
  });

  it('null when any part has no clip, or the text is blank', () => {
    expect(clipUrlsFor(look, 'bread, no-such-word-zzz')).toBeNull();
    expect(clipUrlsFor(look, '   ')).toBeNull();
  });
});
