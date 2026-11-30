// Collects every text the English run can speak, from the Phase 2A content
// data. Order is deterministic: bank words (bank order), letters a–z,
// pattern sentences (pattern order), then what-is Q+A combos (the question
// the item shows + the answer sentence, as `speakTextFor` joins them).
// Run with tsx to emit items.json — the clip generator's input list.
//
// The seed list (R74 step 1) lives in seed.json, the single source the
// generator script reads too; items.json marks seed items so `--seed` runs
// only them.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOK_PATTERN_SENTENCES } from '../../src/english/content/look/look-patterns';
import {
  LOOK_PHONICS_INITIAL,
  LOOK_PHONICS_SHORT_VOWELS,
} from '../../src/english/content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../src/english/content/look/look-units';
import { ENGLISH_PATTERN_SENTENCES } from '../../src/english/content/patterns';
import { ENGLISH_WORD_BANK } from '../../src/english/content/word-bank';
import type { EnglishPattern } from '../../src/english/english-types';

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
 * patterns have no question). No seed flag: the seed list is the CEC
 * step-1 subset. Nothing here is a bare letter: Look letter-pick prompts
 * are key words (phonics-initial) or skeletons (short vowels).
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
  return texts;
}

if (process.argv[1] !== undefined && import.meta.url === `file://${process.argv[1]}`) {
  main();
}
