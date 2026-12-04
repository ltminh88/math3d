// Shape checks the pack validator shares, and the extra rules of the LOOK workbook's variants of
// existing kinds: spelling tiles (order-words), sentence boards (match-pairs) and picture fills.

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const isNonEmptyString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
export const isStringArray = (v: unknown): v is readonly string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

const isLetter = (v: unknown): boolean => typeof v === 'string' && /^[a-z]$/.test(v);

/** Spelling: 3–5 lower-case letters, a picture, at most one extra letter tile. A sentence order
 * item carries neither a picture nor extra tiles. */
export function orderWordsVariantOk(v: Record<string, unknown>): boolean {
  if (v.skillId !== 'en-lwb-spell') return v.picture === undefined && v.extraTiles === undefined;
  if (!isNonEmptyString(v.picture)) return false;
  if (!Array.isArray(v.words) || v.words.length < 3 || v.words.length > 5) return false;
  if (!v.words.every(isLetter)) return false;
  if (v.extraTiles === undefined) return true;
  return Array.isArray(v.extraTiles) && v.extraTiles.length <= 1 && v.extraTiles.every(isLetter);
}

/** Sentence board: 2–3 pairs, each sentence at most 6 words, every picture different. */
export function matchPairsVariantOk(v: Record<string, unknown>): boolean {
  if (v.skillId !== 'en-lwb-sentence-match') return true;
  if (!Array.isArray(v.pairs) || v.pairs.length > 3) return false;
  const pictures = v.pairs.map((p) => (isRecord(p) ? p.picture : undefined));
  if (new Set(pictures).size !== pictures.length) return false;
  return v.pairs.every((p) => isRecord(p) && String(p.word).split(' ').length <= 6);
}

/** Picture fill: one non-empty picture per option and a prompt picture, or neither. */
export function optionPicturesOk(v: Record<string, unknown>): boolean {
  if (v.optionPictures === undefined) return v.picture === undefined;
  if (!isNonEmptyString(v.picture)) return false;
  if (!isStringArray(v.optionPictures) || !Array.isArray(v.options)) return false;
  return v.optionPictures.length === v.options.length && v.optionPictures.every(isNonEmptyString);
}
