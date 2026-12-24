// Collects every text the English run can speak, from the Phase 2A content
// data plus the 1B/2B/3B own text (CEC letter + review sentences, Look
// question sentences, reading lines and prompts). Order is deterministic:
// bank words (bank order), letters a–z, pattern sentences (pattern order),
// then what-is Q+A combos (the question the item shows + the answer
// sentence, as `speakTextFor` joins them), then the Phase 4 sentences.
// Run with tsx to emit items.json — the clip generator's input list.
//
// The seed list (R74 step 1) lives in seed.json, the single source the
// generator script reads too; items.json marks seed items so `--seed` runs
// only them.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CEC_LETTER_SENTENCES } from '../../src/english/content/cec-letter-sentences';
import { CEC_MORE_LETTER_SENTENCES } from '../../src/english/content/cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../src/english/content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES } from '../../src/english/content/look/look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCE_LIST,
  LOOK_STARTER_PATTERN_SENTENCES,
} from '../../src/english/content/look/look-patterns-questions';
import {
  LOOK_PHONICS_INITIAL,
  LOOK_PHONICS_SHORT_VOWELS,
} from '../../src/english/content/look/look-phonics';
import { LOOK_READING_TEXTS } from '../../src/english/content/look/look-reading-texts';
import { LOOK_WORD_BANK } from '../../src/english/content/look/look-units';
import { ENGLISH_PATTERN_SENTENCES } from '../../src/english/content/patterns';
import { ENGLISH_WORD_BANK } from '../../src/english/content/word-bank';
import type { EnglishPattern } from '../../src/english/english-types';
import {
  lentCecSentenceTexts,
  lookListenSentenceTexts,
  lookWorkbookSentenceTexts,
} from './collect-look-sentence-clip-texts';

export type ClipKind = 'word' | 'letter' | 'sentence';

export interface ClipText {
  readonly text: string;
  readonly kind: ClipKind;
  readonly seed: boolean;
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

const PATTERN_ORDER: readonly EnglishPattern[] = [
  'this-is',
  'i-like',
  'i-have',
  'i-can',
  'i-see',
  'what-is',
  'my-favourite',
];

/** The fixed step-1 seed list (12 words + 5 letters + 4 sentences). */
export const SEED_TEXTS: readonly string[] = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'seed.json'), 'utf8'),
) as readonly string[];

/** Every speakable text, in deterministic order. */
export function collectClipTexts(): ClipText[] {
  const seed = new Set(SEED_TEXTS);
  const texts: ClipText[] = [];
  for (const word of ENGLISH_WORD_BANK) {
    texts.push({ text: word.word, kind: 'word', seed: seed.has(word.word) });
  }
  for (const letter of ALPHABET) {
    texts.push({ text: letter, kind: 'letter', seed: seed.has(letter) });
  }
  for (const pattern of PATTERN_ORDER) {
    for (const words of ENGLISH_PATTERN_SENTENCES[pattern]) {
      const text = words.join(' ');
      texts.push({ text, kind: 'sentence', seed: seed.has(text) });
    }
  }
  // what-is items speak "question + answer" (see speakTextFor): the question
  // is "What is this?" for even answers, "What is that?" for odd ones.
  ENGLISH_PATTERN_SENTENCES['what-is'].forEach((words, index) => {
    const question = index % 2 === 0 ? 'What is this?' : 'What is that?';
    const text = `${question} ${words.join(' ')}`;
    texts.push({ text, kind: 'sentence', seed: seed.has(text) });
  });
  // Phase 4 audio: the 1B letter sentences (one per letter, a–z order) and
  // the 1B review sentences (how-many / o-clock / i-am, template order) —
  // own text, joined bare like every other CEC sentence. The speaker
  // punctuates them at run time ("How many cats?"), and the lookup falls
  // back to the bare key (see emitAudioMap), so no punctuated key is needed.
  for (const words of [
    ...Object.values(CEC_LETTER_SENTENCES),
    ...Object.values(CEC_MORE_LETTER_SENTENCES).flat(),
  ]) {
    const text = words.join(' ');
    texts.push({ text, kind: 'sentence', seed: seed.has(text) });
  }
  for (const sentences of Object.values(CEC_REVIEW_SENTENCES)) {
    for (const words of sentences) {
      const text = words.join(' ');
      texts.push({ text, kind: 'sentence', seed: seed.has(text) });
    }
  }
  return texts;
}

/** Emit items.json next to this file (the generator's input list). */
function main(): void {
  const dir = dirname(fileURLToPath(import.meta.url));
  const bookFlag = process.argv.indexOf('--book');
  const book =
    process.argv.find((a) => a.startsWith('--book='))?.slice('--book='.length) ??
    (bookFlag >= 0 ? process.argv[bookFlag + 1] : undefined);
  if (book === 'look') {
    const items = collectLookClipTexts();
    writeFileSync(join(dir, 'items-look.json'), `${JSON.stringify(items, null, 2)}\n`, 'utf8');
    console.log(`wrote items-look.json: ${items.length} texts`);
    return;
  }
  if (book !== undefined && book !== 'cec') throw new Error(`collect-items: unknown book ${book}`);
  const items = collectClipTexts();
  writeFileSync(join(dir, 'items.json'), `${JSON.stringify(items, null, 2)}\n`, 'utf8');
  const seeds = items.filter((i) => i.seed).length;
  console.log(`wrote items.json: ${items.length} texts (${seeds} seed)`);
}

/**
 * Every speakable Look text, in deterministic order: bank words (bank
 * order), phonics key words missing from the bank (initial order, then
 * short-vowel order), short-vowel skeletons (`c_t` — the letter-pick
 * prompt, one per distinct skeleton), then pattern sentences as
 * `question + sentence` (Look sentences always carry their question, so
 * the bare sentence is never spoken and gets no clip — unlike CEC, whose
 * patterns have no question). Phase 4 adds the question-form sentences,
 * the reading lines and the reading question prompts, in that order.
 * No seed flag: the seed list is the CEC step-1 subset. Nothing here is
 * a bare letter: Look letter-pick prompts are key words (phonics-initial)
 * or skeletons (short vowels).
 */
export function collectLookClipTexts(): ClipText[] {
  const texts: ClipText[] = [];
  const seen = new Set<string>();
  const push = (text: string, kind: ClipKind): void => {
    if (seen.has(text)) return;
    seen.add(text);
    texts.push({ text, kind, seed: false });
  };
  for (const word of LOOK_WORD_BANK) push(word.word, 'word');
  for (const word of [...LOOK_PHONICS_INITIAL, ...LOOK_PHONICS_SHORT_VOWELS]) {
    push(word.word, 'word');
  }
  for (const word of LOOK_PHONICS_SHORT_VOWELS) {
    push(`${word.word[0]}_${word.word.slice(2)}`, 'word');
  }
  for (let unit = 1; unit <= 12; unit++) {
    for (const sentence of LOOK_PATTERN_SENTENCES[unit] ?? []) {
      push(`${sentence.question} ${sentence.words.join(' ')}`, 'sentence');
    }
  }
  // Phase 4 audio: the 2B question-form sentences (72 + 6 Starter), the
  // 24 reading texts line by line, and the reading question prompts (3B
  // read-and-answer) — all own text. The push() dedup keeps one entry
  // when a text is already listed.
  for (const sentence of [
    ...LOOK_PATTERN_QUESTION_SENTENCE_LIST,
    ...LOOK_STARTER_PATTERN_SENTENCES,
  ]) {
    push(`${sentence.question} ${sentence.words.join(' ')}`, 'sentence');
  }
  for (const text of LOOK_READING_TEXTS) {
    for (const line of text.lines) push(line, 'sentence');
    for (const question of text.questions) push(question.prompt, 'sentence');
  }
  // Sentences the items build at play time: bare Look listen sentences,
  // the LOOK workbook's own text (the workbook reads this map) and what the
  // workbook kinds say in the CEC stages that borrow them.
  for (const text of [
    ...lookListenSentenceTexts(),
    ...lookWorkbookSentenceTexts(),
    ...lentCecSentenceTexts(),
  ]) {
    push(text, 'sentence');
  }
  return texts;
}

if (process.argv[1] !== undefined && import.meta.url === `file://${process.argv[1]}`) {
  main();
}
