// Book-pack contract (Phase 0): the `POST /api/english-pack` shape and the pure
// `isEnglishPack()` validator. The function itself lands in Phase 4 (reviewer);
// this file only pins the shapes both sides agree on, so 1B/2A/3B can build
// against them now. No passphrase or secret lives here — only the env var name.
import { ENGLISH_BOOKS } from './english-books';
import {
  colorByTextOk,
  isNonEmptyString,
  isRecord,
  isStringArray,
  matchPairsVariantOk,
  orderWordsVariantOk,
  pictureFillOk,
  placeStickerOk,
  sentenceBuilderOk,
  valueCheckOk,
  wordSearchOk,
} from './english-pack-shape-checks';
import type { EnglishBookId, EnglishItem, EnglishPack } from './english-types';

/** The pack endpoint (Vercel function, Phase 4). */
export const ENGLISH_PACK_ENDPOINT = '/api/english-pack';
/** Env var holding the family passphrase (the author sets it; never in the repo). */
export const ENGLISH_PACK_PASSPHRASE_ENV = 'ENGLISH_PACK_PASSPHRASE';
/** Every pack response is `Cache-Control: no-store` (a pack must never be cached). */
export const ENGLISH_PACK_CACHE_CONTROL = 'no-store';
// The stage a pack can be asked for is per-book (`stage ≤ book.stages`,
// checked in `isEnglishPack`) — there is no shared stage list anymore.

export type EnglishPackPart = 'items' | 'images';

export interface EnglishPackRequest {
  readonly passphrase: string;
  readonly part: EnglishPackPart;
  readonly stage?: number;
  /** The book the pack is asked for (absent = `cec`). */
  readonly book?: EnglishBookId;
}

export type EnglishPackErrorCode = 'bad-passphrase' | 'pack-unavailable';

export type EnglishPackResponse =
  | { readonly ok: true; readonly pack: EnglishPack }
  | { readonly ok: false; readonly error: EnglishPackErrorCode };

/** Every index 0..n-1 exactly once. */
function isOrderOf(v: unknown, n: number): v is readonly number[] {
  if (!Array.isArray(v) || v.length !== n) return false;
  if (!v.every((i) => Number.isInteger(i) && i >= 0 && i < n)) return false;
  return new Set(v).size === n;
}

function isPictureChoice(v: unknown): boolean {
  return isRecord(v) && isNonEmptyString(v.word) && isNonEmptyString(v.picture);
}

function isEnglishItem(v: unknown, skillIds: readonly string[]): v is EnglishItem {
  if (!isRecord(v)) return false;
  if (typeof v.skillId !== 'string' || !skillIds.includes(v.skillId)) return false;
  if (v.source !== 'own' && v.source !== 'pack') return false;
  switch (v.kind) {
    case 'listen-pick-picture': {
      if (!isNonEmptyString(v.word) || !Array.isArray(v.choices) || v.choices.length < 2)
        return false;
      if (!v.choices.every(isPictureChoice)) return false;
      if (v.listenOnly !== undefined && typeof v.listenOnly !== 'boolean') return false;
      return v.choices.some((c) => isRecord(c) && c.word === v.word);
    }
    case 'match-pairs': {
      if (!Array.isArray(v.pairs) || v.pairs.length < 2) return false;
      if (!v.pairs.every(isPictureChoice)) return false;
      const words = v.pairs.map((p) => (isRecord(p) ? p.word : undefined));
      return new Set(words).size === words.length && matchPairsVariantOk(v);
    }
    case 'order-words': {
      if (!isStringArray(v.words) || v.words.length < 2) return false;
      if (!v.words.every(isNonEmptyString)) return false;
      if (v.question !== undefined && typeof v.question !== 'string') return false;
      return orderWordsVariantOk(v);
    }
    case 'fill-pattern': {
      if (!isStringArray(v.sentence) || v.sentence.length < 2) return false;
      if (!v.sentence.every(isNonEmptyString)) return false;
      if (typeof v.blankIndex !== 'number' || !Number.isInteger(v.blankIndex)) return false;
      if (v.blankIndex < 0 || v.blankIndex >= v.sentence.length) return false;
      if (!isStringArray(v.options) || v.options.length < 2 || v.options.length > 4) return false;
      if (!v.options.every(isNonEmptyString)) return false;
      if (v.question !== undefined && typeof v.question !== 'string') return false;
      return v.options.includes(v.sentence[v.blankIndex] as string) && pictureFillOk(v);
    }
    case 'letter-pick':
      return (
        isNonEmptyString(v.prompt) &&
        isStringArray(v.choices) &&
        v.choices.length >= 2 &&
        v.choices.every(isNonEmptyString) &&
        typeof v.answer === 'string' &&
        v.choices.includes(v.answer) &&
        (v.picture === undefined || v.picture === null || typeof v.picture === 'string')
      );
    case 'trace-letter': {
      if (!isNonEmptyString(v.letter) || v.letter.length !== 1) return false;
      if (!/[a-zA-Z]/.test(v.letter)) return false;
      if (v.case !== 'lower' && v.case !== 'upper') return false;
      // The case flag must match the letter's own case.
      return v.case === 'lower'
        ? v.letter === v.letter.toLowerCase()
        : v.letter === v.letter.toUpperCase();
    }
    case 'listen-choose-sentence': {
      if (!isNonEmptyString(v.sentence)) return false;
      if (!isStringArray(v.choices) || v.choices.length < 2 || v.choices.length > 3) return false;
      if (!v.choices.every(isNonEmptyString)) return false;
      return v.choices.includes(v.sentence);
    }
    case 'read-and-answer': {
      if (!isStringArray(v.text) || v.text.length < 1) return false;
      if (!v.text.every(isNonEmptyString)) return false;
      if (!isNonEmptyString(v.question)) return false;
      if (!isStringArray(v.choices) || v.choices.length < 2 || v.choices.length > 3) return false;
      if (!v.choices.every(isNonEmptyString)) return false;
      if (!isNonEmptyString(v.answer)) return false;
      return v.choices.includes(v.answer);
    }
    case 'same-initial-sound': {
      if (!isNonEmptyString(v.sound) || v.sound.length !== 1 || !/[a-zA-Z]/.test(v.sound))
        return false;
      if (v.hearOnly !== undefined && typeof v.hearOnly !== 'boolean') return false;
      if (!Array.isArray(v.choices) || v.choices.length !== 6) return false;
      if (!v.choices.every(isPictureChoice)) return false;
      const words = v.choices.map((c) => (isRecord(c) ? c.word : undefined));
      if (new Set(words).size !== words.length) return false;
      if (!isStringArray(v.answers) || v.answers.length < 1 || v.answers.length > 3) return false;
      if (!v.answers.every(isNonEmptyString)) return false;
      if (new Set(v.answers).size !== v.answers.length) return false;
      return v.answers.every((a) => words.includes(a));
    }
    case 'true-false': {
      if (!isStringArray(v.pictures) || v.pictures.length < 1 || v.pictures.length > 4)
        return false;
      if (!v.pictures.every(isNonEmptyString)) return false;
      return isNonEmptyString(v.sentence) && typeof v.answer === 'boolean';
    }
    case 'number-pictures': {
      if (!isStringArray(v.lines) || v.lines.length < 1 || v.lines.length > 4) return false;
      if (!v.lines.every(isNonEmptyString)) return false;
      if (!isStringArray(v.pictures) || v.pictures.length < 3 || v.pictures.length > 4)
        return false;
      if (!v.pictures.every(isNonEmptyString)) return false;
      if (new Set(v.pictures).size !== v.pictures.length) return false;
      if (!isOrderOf(v.order, v.pictures.length)) return false;
      return v.order.some((picture, place) => picture !== place);
    }
    case 'word-search':
      return wordSearchOk(v);
    case 'sentence-builder':
      return sentenceBuilderOk(v);
    case 'place-sticker':
      return placeStickerOk(v);
    case 'color-by-text':
      return colorByTextOk(v);
    case 'value-check':
      return valueCheckOk(v);
    default:
      return false;
  }
}

/**
 * Pure pack validator: version 1, an items array of well-formed items whose
 * skill ids exist in the pack's book (`cec` when absent), an optional stage
 * within the book (`stage ≤ book.stages`), optional `itemStages` (one stage of
 * the book per item, index for index), and optional image data (string
 * map). It checks shape only — never the passphrase, never the content's origin.
 */
export function isEnglishPack(value: unknown): value is EnglishPack {
  if (!isRecord(value)) return false;
  if (value.version !== 1) return false;
  const raw = value.book === undefined ? 'cec' : value.book;
  if (typeof raw !== 'string' || !Object.hasOwn(ENGLISH_BOOKS, raw)) return false;
  const book = raw as EnglishBookId;
  const skillIds: readonly string[] = ENGLISH_BOOKS[book].skillIds;
  if (!Array.isArray(value.items) || !value.items.every((i) => isEnglishItem(i, skillIds)))
    return false;
  const stages = ENGLISH_BOOKS[book].stages;
  const inBook = (s: unknown) =>
    typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= stages;
  if (value.stage !== undefined && !inBook(value.stage)) return false;
  if (value.itemStages !== undefined) {
    if (!Array.isArray(value.itemStages) || value.itemStages.length !== value.items.length)
      return false;
    if (!value.itemStages.every(inBook)) return false;
  }
  if (value.images !== undefined) {
    if (!isRecord(value.images)) return false;
    if (!Object.values(value.images).every((v) => typeof v === 'string')) return false;
  }
  return true;
}
