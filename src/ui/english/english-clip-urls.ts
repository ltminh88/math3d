// The recorded clips a spoken text plays, in order, for one book's audio map.
// A text the map lists plays its own clip. A text the run builds from listed
// parts plays the parts back to back: a story read as one ("I take a bath.
// I go to bed.") splits into its sentences, a match board's word list
// ("cat, dog, fish") into its words. A trace letter, in either case and in
// either book, plays the CEC letter-name clip. Look sentences live in their own map, which only
// this module imports, so they load with the speaker, not with the item generators.
import { englishClipUrl } from '../../english/content/audio-map';
import { englishClipUrlLook } from '../../english/content/look/audio-map-look';
import { englishClipUrlLookSentence } from '../../english/content/look/audio-map-look-sentences';
import type { EnglishBookId } from '../../english/english-types';

export type ClipLookup = (text: string) => string | null;

/** Clip URL for the exact text in the run's book (Phase 5: Look has its own map; the LOOK
 * workbook practises Look words, so it reads the same map). A CEC stage borrows the workbook's
 * true/false and letter-pair kinds, whose sentences are recorded with the workbook's. */
export function englishClipUrlForBook(bookId: EnglishBookId, text: string): string | null {
  return bookId === 'cec'
    ? (englishClipUrl(text) ?? englishClipUrlLookSentence(text))
    : lookClipUrl(text);
}

function lookClipUrl(text: string): string | null {
  return englishClipUrlLook(text) ?? englishClipUrlLookSentence(text);
}

/**
 * Clip URL for the exact text in either book (R180: daily practice mixes
 * books). Shared texts resolve to the same CEC clip in both maps, so the
 * Look-first order never changes a shared word's clip.
 */
export function englishClipUrlAny(text: string): string | null {
  return lookClipUrl(text) ?? englishClipUrl(text);
}

/** The lookup for a run's book ('both' for daily runs that mix books). */
export function clipLookupFor(book: EnglishBookId | 'both'): ClipLookup {
  return book === 'both' ? englishClipUrlAny : (text) => englishClipUrlForBook(book, text);
}

const SINGLE_LETTER = /^[A-Za-z]$/;
const SPLITS: readonly RegExp[] = [/(?<=[.?!])\s+/, /,\s+/];

function oneClip(lookup: ClipLookup, text: string): string | null {
  if (SINGLE_LETTER.test(text)) return englishClipUrl(text.toLowerCase());
  return lookup(text);
}

/** The clips that say `text`, or null when it has no recording. */
export function clipUrlsFor(lookup: ClipLookup, text: string): string[] | null {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  const whole = oneClip(lookup, trimmed);
  if (whole !== null) return [whole];
  for (const split of SPLITS) {
    const parts = trimmed.split(split);
    if (parts.length < 2) continue;
    const urls = parts.map((part) => oneClip(lookup, part));
    if (urls.every((url) => url !== null)) return urls as string[];
  }
  return null;
}
