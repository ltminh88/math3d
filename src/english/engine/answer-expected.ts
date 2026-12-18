// What the current item expects, in the terms a spec taps (test hook). Split from
// answer-check.ts so each kind adds its case here without growing the checker.
import type { EnglishItem } from '../english-types';
import { valueCheckAnswer } from './items/value-check-item';
import { wordSearchEnds } from './word-search-grid';

/** What the current item expects, in the terms a spec taps (test hook). */
export type EnglishExpected =
  | { kind: 'listen-pick-picture'; index: number }
  | { kind: 'letter-pick'; index: number }
  | { kind: 'fill-pattern'; index: number }
  | { kind: 'match-pairs'; pairs: readonly { word: string; picture: string }[] }
  | { kind: 'order-words'; words: readonly string[] }
  | { kind: 'trace-letter'; letter: string }
  | { kind: 'listen-choose-sentence'; index: number }
  | { kind: 'read-and-answer'; index: number }
  | { kind: 'same-initial-sound'; words: readonly string[] }
  | { kind: 'true-false'; value: boolean }
  | { kind: 'number-pictures'; order: readonly number[] }
  | { kind: 'word-search'; words: readonly { from: number; to: number }[] }
  | { kind: 'sentence-builder'; cards: readonly string[] }
  | { kind: 'place-sticker'; sticker: number; place: number }
  | { kind: 'color-by-text'; color: number; object: number }
  | { kind: 'case-pair'; index: number }
  | { kind: 'value-check'; index: number };

export function expectedOf(item: EnglishItem): EnglishExpected {
  switch (item.kind) {
    case 'listen-pick-picture':
      return {
        kind: 'listen-pick-picture',
        index: item.choices.findIndex((c) => c.word === item.word),
      };
    case 'letter-pick':
      return { kind: 'letter-pick', index: item.choices.indexOf(item.answer) };
    case 'fill-pattern':
      return {
        kind: 'fill-pattern',
        index: item.options.indexOf(item.sentence[item.blankIndex] as string),
      };
    case 'match-pairs':
      return { kind: 'match-pairs', pairs: item.pairs };
    case 'order-words':
      return { kind: 'order-words', words: item.words };
    case 'trace-letter':
      return { kind: 'trace-letter', letter: item.letter };
    case 'listen-choose-sentence':
      return { kind: 'listen-choose-sentence', index: item.choices.indexOf(item.sentence) };
    case 'read-and-answer':
      return { kind: 'read-and-answer', index: item.choices.indexOf(item.answer) };
    case 'same-initial-sound':
      return { kind: 'same-initial-sound', words: item.answers };
    case 'true-false':
      return { kind: 'true-false', value: item.answer };
    case 'number-pictures':
      return { kind: 'number-pictures', order: item.order };
    case 'word-search':
      return { kind: 'word-search', words: wordSearchEnds(item) };
    case 'sentence-builder':
      return { kind: 'sentence-builder', cards: item.cards };
    case 'place-sticker':
      return { kind: 'place-sticker', sticker: item.answerSticker, place: item.answerPlace };
    case 'color-by-text':
      return { kind: 'color-by-text', color: item.answerColor, object: item.answerObject };
    case 'case-pair':
      return { kind: 'case-pair', index: item.answer };
    case 'value-check':
      return { kind: 'value-check', index: valueCheckAnswer(item) };
  }
}
