// Shape checks the pack validator shares, the extra rules of the LOOK workbook's variants of
// existing kinds (spelling tiles, sentence boards, picture fills) and the word-search grid.
import { VALUE_CHECK_UNITS } from './content/look-wb/look-wb-kind-support';
import { strayWords } from './engine/word-search-grid';

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const isNonEmptyString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
export const isStringArray = (v: unknown): v is readonly string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

const isLetter = (v: unknown): boolean => typeof v === 'string' && /^[a-z]$/.test(v);

/** Spelling: 3–5 lower-case letters, a picture, at most one extra letter tile that is not a
 * letter of the word. A sentence order item carries neither a picture nor extra tiles. */
export function orderWordsVariantOk(v: Record<string, unknown>): boolean {
  if (v.skillId !== 'en-lwb-spell') return v.picture === undefined && v.extraTiles === undefined;
  if (!isNonEmptyString(v.picture)) return false;
  if (!Array.isArray(v.words) || v.words.length < 3 || v.words.length > 5) return false;
  if (!v.words.every(isLetter)) return false;
  if (v.extraTiles === undefined) return true;
  const words: unknown[] = v.words;
  return (
    Array.isArray(v.extraTiles) &&
    v.extraTiles.length <= 1 &&
    v.extraTiles.every((tile) => isLetter(tile) && !words.includes(tile))
  );
}

/** Sentence board: 3 pairs, each sentence at most 6 words, every picture different. */
export function matchPairsVariantOk(v: Record<string, unknown>): boolean {
  if (v.skillId !== 'en-lwb-sentence-match') return true;
  if (!Array.isArray(v.pairs) || v.pairs.length !== 3) return false;
  const pictures = v.pairs.map((p) => (isRecord(p) ? p.picture : undefined));
  if (new Set(pictures).size !== pictures.length) return false;
  return v.pairs.every((p) => isRecord(p) && String(p.word).split(' ').length <= 6);
}

/** Picture fill: a non-empty prompt picture and at least 3 word options; a plain fill has none. */
export function pictureFillOk(v: Record<string, unknown>): boolean {
  if (v.picture === undefined) return true;
  return isNonEmptyString(v.picture) && Array.isArray(v.options) && v.options.length >= 3;
}

/** Sentence builder: 2+ word cards in order, none ending in the end mark the board adds after
 * the slots, a picture and the picture flag. */
export function sentenceBuilderOk(v: Record<string, unknown>): boolean {
  if (!isStringArray(v.cards) || v.cards.length < 2) return false;
  if (!v.cards.every((card) => isNonEmptyString(card) && !/[.?!]$/.test(card))) return false;
  return isNonEmptyString(v.picture) && typeof v.showPicture === 'boolean';
}

/** The cells a hidden word covers, or null when it does not sit inside a `size` grid. */
function wordCells(w: Record<string, unknown>, size: number): number[] | null {
  const { word, row, col, across } = w;
  if (typeof word !== 'string' || !/^[a-z]{3,}$/.test(word) || typeof across !== 'boolean')
    return null;
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
  const [r, c] = [row as number, col as number];
  if (r < 0 || c < 0 || (across ? c : r) + word.length > size || (across ? r : c) >= size)
    return null;
  return [...word].map((_, i) => (across ? r * size + c + i : (r + i) * size + c));
}

/** Word search: a 6×6 or 7×7 grid of lower-case letters and 3–5 different words, each with a
 * picture, on cells of its own, spelled by the grid where it says, and, as the generator
 * guarantees, no second copy of a word and no other known or blocked word in any direction. */
export function wordSearchOk(v: Record<string, unknown>): boolean {
  if (!isStringArray(v.rows) || v.rows.length < 6 || v.rows.length > 7) return false;
  const size = v.rows.length;
  if (!v.rows.every((row) => row.length === size && /^[a-z]+$/.test(row))) return false;
  if (typeof v.showWords !== 'boolean') return false;
  if (!Array.isArray(v.words) || v.words.length < 3 || v.words.length > 5) return false;
  const letters = v.rows.join('');
  const taken = new Set<number>();
  const seen = new Set<string>();
  for (const w of v.words) {
    if (!isRecord(w) || !isNonEmptyString(w.picture)) return false;
    const cells = wordCells(w, size);
    if (!cells || seen.has(w.word as string)) return false;
    seen.add(w.word as string);
    if (cells.map((cell) => letters[cell]).join('') !== w.word) return false;
    if (cells.some((cell) => taken.has(cell))) return false;
    for (const cell of cells) taken.add(cell);
  }
  return (
    strayWords(v.rows, v.words as { word: string; row: number; col: number; across: boolean }[])
      .length === 0
  );
}

const isIndexOf = (v: unknown, length: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < length;

const distinctField = (rows: readonly Record<string, unknown>[], field: string): boolean =>
  new Set(rows.map((row) => row[field])).size === rows.length;

/** Place-sticker: a command, 3–4 unlike stickers, 3–4 unlike places, both answer indices. */
export function placeStickerOk(v: Record<string, unknown>): boolean {
  if (!isNonEmptyString(v.instruction)) return false;
  if (!Array.isArray(v.stickers) || v.stickers.length < 3 || v.stickers.length > 4) return false;
  if (!Array.isArray(v.places) || v.places.length < 3 || v.places.length > 4) return false;
  const stickers = v.stickers as unknown[];
  const places = v.places as unknown[];
  if (
    !stickers.every((s) => isRecord(s) && isNonEmptyString(s.word) && isNonEmptyString(s.picture))
  )
    return false;
  if (
    !places.every(
      (place) =>
        isRecord(place) &&
        isNonEmptyString(place.phrase) &&
        isNonEmptyString(place.anchor) &&
        isNonEmptyString(place.picture),
    )
  )
    return false;
  const stickerRows = stickers as Record<string, unknown>[];
  const placeRows = places as Record<string, unknown>[];
  if (!distinctField(stickerRows, 'word') || !distinctField(stickerRows, 'picture')) return false;
  if (!distinctField(placeRows, 'phrase') || !distinctField(placeRows, 'picture')) return false;
  return isIndexOf(v.answerSticker, stickers.length) && isIndexOf(v.answerPlace, places.length);
}

const pictureRowsOk = (rows: unknown): rows is Record<string, unknown>[] =>
  Array.isArray(rows) &&
  rows.length === 3 &&
  rows.every((r) => isRecord(r) && isNonEmptyString(r.word) && isNonEmptyString(r.picture)) &&
  distinctField(rows as Record<string, unknown>[], 'word') &&
  distinctField(rows as Record<string, unknown>[], 'picture');

/** Color-by-text: a sentence, exactly three unlike colors and three unlike objects (the
 * board, its gloss lines and its rows are built for three of each), both answer indices. */
export function colorByTextOk(v: Record<string, unknown>): boolean {
  if (!isNonEmptyString(v.sentence)) return false;
  if (!pictureRowsOk(v.colors) || !pictureRowsOk(v.objects)) return false;
  return isIndexOf(v.answerColor, v.colors.length) && isIndexOf(v.answerObject, v.objects.length);
}

/** Case-pair: a prompt, one lowercase target letter, its key word, 4 letter choices. */
export function casePairOk(v: Record<string, unknown>): boolean {
  if (!isNonEmptyString(v.prompt) || !isNonEmptyString(v.keyWord)) return false;
  if (typeof v.letter !== 'string' || !/^[a-z]$/.test(v.letter)) return false;
  if (!Array.isArray(v.choices) || v.choices.length !== 4) return false;
  if (!v.choices.every((c) => typeof c === 'string' && /^[a-z]$/.test(c))) return false;
  if (new Set(v.choices).size !== v.choices.length) return false;
  return isIndexOf(v.answer, v.choices.length) && v.choices[v.answer as number] === v.letter;
}

const hasText = (v: unknown): boolean => typeof v === 'string' && v.trim().length > 0;

/**
 * Value-check: the workbook's own pack form, one item per scheduled unit. The key and the
 * clip id must name that unit, the clip must be base64 audio data (a pack can never make
 * the game load an outside URL), and the item carries no scenes — the game draws those
 * itself, once per play. The book gates it too, because the extra book shares the
 * workbook's skill ids.
 */
export function valueCheckOk(v: Record<string, unknown>, book: string): boolean {
  if (book !== 'look-wb' || v.skillId !== 'en-lwb-value-check' || v.source !== 'pack') return false;
  if (v.scenes !== undefined || v.answer !== undefined) return false;
  const unit = v.unit;
  if (typeof unit !== 'number' || !VALUE_CHECK_UNITS.includes(unit)) return false;
  if (v.key !== `look-wb.value.${unit}` || v.clipId !== `look-wb-value-u${unit}`) return false;
  if (!hasText(v.sentence) || !hasText(v.gloss)) return false;
  if (typeof v.clip !== 'string') return false;
  const payload = /^data:audio\/(?:mpeg|mp3);base64,([A-Za-z0-9+/]+={0,2})$/.exec(v.clip)?.[1];
  if (payload === undefined) return false;
  // At most 100 KB of audio per clip, so nine clips cannot bloat the pack.
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0;
  return (payload.length / 4) * 3 - padding <= 100 * 1024;
}

/** Kinds whose whole check is one shape function (value-check also needs the book). */
export const SHAPE_ONLY_CHECKS = {
  'word-search': wordSearchOk,
  'sentence-builder': sentenceBuilderOk,
  'place-sticker': placeStickerOk,
  'color-by-text': colorByTextOk,
  'case-pair': casePairOk,
} as const;
