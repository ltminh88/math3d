// Answer check (Phase 1B, pure): one user action against one item.
// A "wrong pick index" is returned for the recorder's `wrongAnswers` (the
// Leitner box drops once per wrong attempt; `errs` keeps the index of the
// wrong choice, or the first misplaced position for order-words and number-pictures;
// place-sticker and color-by-text keep the wrong first tap's index, else the wrong
// second tap's index offset past the first row, so the two halves never share an index).
import type { EnglishItem } from '../english-types';
import { valueCheckAnswer } from './items/value-check-item';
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
  | { kind: 'place-sticker'; sticker: number; place: number }
  | { kind: 'color-by-text'; color: number; object: number }
  | { kind: 'case-pair'; index: number }
  | { kind: 'value-check'; index: number };

/** The ✓ button is choice 0, the ✗ button choice 1 (the recorder's wrong-pick index). */
const trueFalseIndex = (value: boolean): number => (value ? 0 : 1);

export interface CheckedAnswer {
  readonly correct: boolean;
  /** 0-based index of the wrong pick, or the first misplaced position; null when right. */
  readonly wrongPickIndex: number | null;
}

/** Two taps, both must be right (place-sticker, color-by-text). */
function checkTwoTaps(
  first: number,
  answerFirst: number,
  second: number,
  answerSecond: number,
  firstRow: number,
): CheckedAnswer {
  const firstRight = first === answerFirst;
  if (firstRight && second === answerSecond) return { correct: true, wrongPickIndex: null };
  return { correct: false, wrongPickIndex: firstRight ? firstRow + second : first };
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
      // Spelling (workbook or lent, phase 2): letter tiles, judged as one word.
      const spelling =
        item.picture !== undefined && item.words.every((word) => /^[a-z]$/.test(word));
      if (spelling && attempt.words.join('') === item.words.join('')) {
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
      return checkTwoTaps(
        attempt.sticker,
        item.answerSticker,
        attempt.place,
        item.answerPlace,
        item.stickers.length,
      );
    }
    case 'color-by-text': {
      if (attempt.kind !== 'color-by-text') throw new Error('checkAnswer: kind mismatch');
      return checkTwoTaps(
        attempt.color,
        item.answerColor,
        attempt.object,
        item.answerObject,
        item.colors.length,
      );
    }
    case 'case-pair': {
      if (attempt.kind !== 'case-pair') throw new Error('checkAnswer: kind mismatch');
      const correct = attempt.index === item.answer;
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
    case 'value-check': {
      if (attempt.kind !== 'value-check') throw new Error('checkAnswer: kind mismatch');
      const correct = attempt.index === valueCheckAnswer(item);
      return { correct, wrongPickIndex: correct ? null : attempt.index };
    }
  }
}

export { type EnglishExpected, expectedOf } from './answer-expected';
