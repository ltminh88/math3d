// The sentences a listen-choose-sentence round may play: the stage's own bank, and of it only the
// sentences that can build a wrong choice. Both are worked out once and kept, because a stage asks
// for them on every draw.
import { pick, type Rng } from '../../../learning/seeded-rng';
import { CEC_LETTER_SENTENCES } from '../../content/cec-letter-sentences';
import { CEC_MORE_LETTER_SENTENCES } from '../../content/cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import type { EnglishSkillId, EnglishUnit } from '../../english-types';
import { distractorOptions, type SwapMode } from './listen-sentence-distractors';

const SINGLE_LETTER = /^[a-zA-Z]$/;
const UNIT_NO = /U(\d+)/;

/** Banks whose last words are interchangeable (see listen-sentence-item.ts). */
const FREE_MODE_UNITS = new Set([8, 9]);

interface SentenceBank {
  /** The sentence to use, when the stage pins it (a CEC letter stage). */
  readonly fixedWords: readonly string[] | null;
  readonly bank: readonly (readonly string[])[];
  readonly mode: SwapMode;
  readonly isQuestionBank: boolean;
}

const lookBankCache = new Map<string, readonly (readonly string[])[]>();
const cecReviewBank = Object.values(CEC_REVIEW_SENTENCES).flat();
const cecLetterBank = [
  ...Object.values(CEC_LETTER_SENTENCES),
  ...Object.values(CEC_MORE_LETTER_SENTENCES).flat(),
];

function lookBank(unitNo: number, isQuestionBank: boolean): readonly (readonly string[])[] {
  const key = `${unitNo}:${isQuestionBank ? 'q' : 's'}`;
  const cached = lookBankCache.get(key);
  if (cached) return cached;
  const sentences = isQuestionBank
    ? LOOK_PATTERN_QUESTION_SENTENCES[unitNo]
    : LOOK_PATTERN_SENTENCES[unitNo];
  const bank = (sentences ?? []).map((s) => s.words);
  lookBankCache.set(key, bank);
  return bank;
}

export function sentenceBank(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): SentenceBank {
  if (skillId.startsWith('en-look-')) {
    const match = UNIT_NO.exec(unit.title);
    // A review or daily round has no U number: draw a unit and a bank.
    const unitNo = match ? Number(match[1]) : 1 + Math.floor(rng() * 12);
    const isQuestionBank = match ? /Câu hỏi/.test(unit.title) : rng() < 0.5;
    return {
      fixedWords: null,
      bank: lookBank(unitNo, isQuestionBank),
      mode: FREE_MODE_UNITS.has(unitNo) ? 'free' : 'frame',
      isQuestionBank,
    };
  }
  // A CEC review stage drills the review bank, not the letter
  // sentences — a separate bank, all three templates flattened. Mode
  // 'frame': the templates have different frames, so only same-prefix last
  // words swap ("How many cats" never becomes "How many happy"). The
  // o-clock sentences stay in the bank but never draw: their last word is
  // always "o'clock", so they build no distractor and the generator's
  // usable filter skips them — they play as order-words instead.
  if (unit.kind === 'review') {
    return {
      fixedWords: null,
      bank: cecReviewBank,
      mode: 'frame',
      isQuestionBank: false,
    };
  }
  const letter = SINGLE_LETTER.test(unit.title)
    ? unit.title.toLowerCase()
    : pick(rng, Object.keys(CEC_LETTER_SENTENCES));
  const own = [
    CEC_LETTER_SENTENCES[letter] as readonly string[],
    ...(CEC_MORE_LETTER_SENTENCES[letter] ?? []),
  ];
  return {
    fixedWords: pick(rng, own),
    bank: cecLetterBank,
    mode: 'free',
    isQuestionBank: false,
  };
}

const usableCache = new WeakMap<
  readonly (readonly string[])[],
  Map<string, readonly (readonly string[])[]>
>();

/** Sentences that can build a distractor (computed once per bank, mode and bank kind). */
export function listenUsableSentences(
  bank: readonly (readonly string[])[],
  mode: SwapMode,
  isQuestionBank: boolean,
): readonly (readonly string[])[] {
  let byKind = usableCache.get(bank);
  if (!byKind) {
    byKind = new Map();
    usableCache.set(bank, byKind);
  }
  const key = `${mode}:${isQuestionBank ? 'q' : 's'}`;
  const cached = byKind.get(key);
  if (cached) return cached;
  const usable = bank.filter(
    (words) => distractorOptions(words, bank, mode, isQuestionBank).length > 0,
  );
  byKind.set(key, usable);
  return usable;
}
