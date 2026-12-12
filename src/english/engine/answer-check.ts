// Answer check (Phase 1B, pure): one user action against one item.
// A "wrong pick index" is returned for the recorder's `wrongAnswers` (the
// Leitner box drops once per wrong attempt; `errs` keeps the index of the
// wrong choice, or the first misplaced position for order-words and number-pictures;
// place-sticker keeps the wrong sticker's tray index, else the wrong place's scene
// index offset past the tray, so the two halves never share an index).
import type { EnglishItem } from '../english-types';
import { wordSearchEnds } from './word-search-grid';

export type EnglishAttempt =
  | { kind: 'listen-pick-picture'; index: number }
  | { kind: 'letter-pick'; index: number }
  | { kind: 'fill-pattern'; index: number }
  | { kind: 'match-pairs'; word: string; picture: string }
  | { kind: 'order-words'; words: readonly string[] }
  | { kind: 'trace-letter'; misses: number }
  | { kind: 'listen-choose-sentence'; index: number }
  | { kind: 'read-and-answer'; index: number }
  | { kind: 'same-initial-sound'; words: readonly string[] }
  | { kind: 'true-false'; value: boolean }
  | { kind: 'number-pictures'; order: readonly number[] }
  | { kind: 'word-search'; from: number; to: number }
  | { kind: 'sentence-builder'; cards: readonly string[] }
  | { kind: 'place-sticker'; sticker: number; place: number };

/** The ✓ button is choice 0, the ✗ button choice 1 (the recorder's wrong-pick index). */
const trueFalseIndex = (value: boolean): number => (value ? 0 : 1);

export interface CheckedAnswer {
  readonly correct: boolean;
  /** 0-based index of the wrong pick, or the first misplaced position; null when right. */
  readonly wrongPickIndex: number | null;
}

export function checkAnswer(item: EnglishItem, attempt: EnglishAttempt): CheckedAnswer {
  switch (item.kind) {
    case 'listen-pick-picture': {
      if (attempt.kind !== 'listen-pick-picture') throw new Error('checkAnswer: kind mismatch');
      const correct = item.choices[attempt.index]?.word === item.word;
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'letter-pick': {
      if (attempt.kind !== 'letter-pick') throw new Error('checkAnswer: kind mismatch');
      const correct = item.choices[attempt.index] === item.answer;
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'fill-pattern': {
      if (attempt.kind !== 'fill-pattern') throw new Error('checkAnswer: kind mismatch');
      const correct = item.options[attempt.index] === item.sentence[item.blankIndex];
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'match-pairs': {
      if (attempt.kind !== 'match-pairs') throw new Error('checkAnswer: kind mismatch');
      const pair = item.pairs.find((p) => p.word === attempt.word);
      const correct = pair?.picture === attempt.picture;
      const idx = item.pairs.findIndex((p) => p.word === attempt.word);
      return { correct, wrongPickIndex: correct ? null : idx < 0 ? 0 : idx };
    }
    case 'order-words': {
      if (attempt.kind !== 'order-words') throw new Error('checkAnswer: kind mismatch');
      if (item.skillId === 'en-lwb-spell' && attempt.words.join('') === item.words.join('')) {
        return { correct: true, wrongPickIndex: null };
      }
      let firstWrong: number | null = null;
      for (let i = 0; i < item.words.length; i++) {
        if (attempt.words[i] !== item.words[i]) {
          firstWrong = i;
          break;
        }
      }
      if (firstWrong === null && attempt.words.length !== item.words.length) {
        firstWrong = attempt.words.length;
      }
      return { correct: firstWrong === null, wrongPickIndex: firstWrong };
    }
    case 'trace-letter': {
      if (attempt.kind !== 'trace-letter') throw new Error('checkAnswer: kind mismatch');
      // Tracing has no wrong answer: finishing the letter is the answer (3A).
      // The pad reports its total failed drags in `misses` — the round turns
      // them into wrong attempts for the reward tier (R285/R286); the answer
      // itself is still correct here.
      return { correct: true, wrongPickIndex: null };
    }
    case 'listen-choose-sentence': {
      if (attempt.kind !== 'listen-choose-sentence') throw new Error('checkAnswer: kind mismatch');
      const correct = item.choices[attempt.index] === item.sentence;
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'read-and-answer': {
      if (attempt.kind !== 'read-and-answer') throw new Error('checkAnswer: kind mismatch');
      const correct = item.choices[attempt.index] === item.answer;
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'same-initial-sound': {
      if (attempt.kind !== 'same-initial-sound') throw new Error('checkAnswer: kind mismatch');
      const picked = new Set(attempt.words);
      const answers = new Set(item.answers);
      const correct = picked.size === answers.size && [...picked].every((w) => answers.has(w));
      if (correct) return { correct: true, wrongPickIndex: null };
      // First a wrongly picked word, else the first missed answer (by choice order).
      const wrongIdx = item.choices.findIndex((c) => picked.has(c.word) && !answers.has(c.word));
      if (wrongIdx >= 0) return { correct: false, wrongPickIndex: wrongIdx };
      const missingIdx = item.choices.findIndex((c) => answers.has(c.word) && !picked.has(c.word));
      return { correct: false, wrongPickIndex: missingIdx >= 0 ? missingIdx : null };
    }
    case 'true-false': {
      if (attempt.kind !== 'true-false') throw new Error('checkAnswer: kind mismatch');
      const correct = attempt.value === item.answer;
      return { correct, wrongPickIndex: correct ? null : trueFalseIndex(attempt.value) };
    }
    case 'number-pictures': {
      if (attempt.kind !== 'number-pictures') throw new Error('checkAnswer: kind mismatch');
      const firstWrong = item.order.findIndex((picture, place) => attempt.order[place] !== picture);
      return { correct: firstWrong < 0, wrongPickIndex: firstWrong < 0 ? null : firstWrong };
    }
    case 'word-search': {
      if (attempt.kind !== 'word-search') throw new Error('checkAnswer: kind mismatch');
      const correct = wordSearchEnds(item).some(
        ({ from, to }) =>
          (from === attempt.from && to === attempt.to) ||
          (from === attempt.to && to === attempt.from),
      );
      return { correct, wrongPickIndex: correct ? null : attempt.from };
    }
    case 'sentence-builder': {
      if (attempt.kind !== 'sentence-builder') throw new Error('checkAnswer: kind mismatch');
      const firstWrong = item.cards.findIndex((card, slot) => attempt.cards[slot] !== card);
      return { correct: firstWrong < 0, wrongPickIndex: firstWrong < 0 ? null : firstWrong };
    }
    case 'place-sticker': {
      if (attempt.kind !== 'place-sticker') throw new Error('checkAnswer: kind mismatch');
      const stickerRight = attempt.sticker === item.answerSticker;
      const placeRight = attempt.place === item.answerPlace;
      if (stickerRight && placeRight) return { correct: true, wrongPickIndex: null };
      return {
        correct: false,
        wrongPickIndex: stickerRight ? item.stickers.length + attempt.place : attempt.sticker,
      };
    }
  }
}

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
  | { kind: 'place-sticker'; sticker: number; place: number };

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
  }
}
