// listen-choose-sentence generator (expansion Phase 3B, pure): hear a
// sentence, pick it from 2–3 written ones. The sentence comes from the
// stage's own bank — a CEC letter sentence ("The cat likes cake"), a CEC
// review sentence ("How many cats") at a review stage, or a Look pattern
// sentence ("It's a pen", "Is it a pen?") — and each distractor differs from
// it in exactly one word, so the child must hear the whole sentence, not
// just one word.
//
// Two distractor forms, both one word:
// - 'noun': the last word swaps with another last word from the same bank.
//   'free' banks (CEC: plural/mass nouns after likes/like; U8: bare verbs
//   after can/can't; U9: colours after is/are) take any last word; the other
//   banks take only a last word from a sentence sharing the prefix (so "It's
//   a pen" never becomes "It's a eraser", and "It's in the kitchen" never
//   becomes "It's on the kitchen"); U12 "We're at/in the …" additionally
//   allows the place table ('park' fits 'at' and 'in', 'beach' only 'at').
// - 'verb-colour': a non-last word swaps — likes→has, like→have, He's↔She's,
//   he↔she, and can↔can't in declarative sentences only (never in a question
//   bank, where "Can't a duck swim?" would read as a trick question).
// A sentence that can build no distractor ("It's an eraser" — the only 'an'
// sentence in U1; "There are shops") is skipped, never forced: the generator
// draws only among usable sentences, so it never throws for a thin bank.
// U12 "Từ mới" has exactly one usable sentence ("We're at the beach"), so it
// yields 2 choices at every tier — the bank is thin there, not the generator.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { CEC_LETTER_SENTENCES } from '../../content/cec-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

type SwapMode = 'free' | 'frame';
type SwapForm = 'noun' | 'verb-colour';

const SINGLE_LETTER = /^[a-zA-Z]$/;
const UNIT_NO = /U(\d+)/;

/** Banks whose last words are interchangeable (see the header). */
const FREE_MODE_UNITS = new Set([8, 9]);

const VERB_SWAPS: Readonly<Record<string, string>> = {
  likes: 'has',
  like: 'have',
  "He's": "She's",
  "She's": "He's",
  he: 'she',
  she: 'he',
};

/** Places that fit each preposition in the U12 "We're …" sentences: the bank
 * pairs 'park' only with 'in', but "We're at the park" is good English, so
 * the noun form may swap 'beach'→'park' under 'at' — never the reverse under
 * 'in' ("We're in the beach" is wrong). */
const PLACE_COMPAT: Readonly<Record<string, readonly string[]>> = {
  at: ['beach', 'park'],
  in: ['park'],
};

/** Possible replacement last words for `words` (never the word itself). */
function nounCandidates(
  words: readonly string[],
  bank: readonly (readonly string[])[],
  mode: SwapMode,
): string[] {
  const last = words[words.length - 1] as string;
  const raw =
    mode === 'free'
      ? bank.map((s) => s[s.length - 1] as string)
      : bank
          .filter(
            (s) => s.length === words.length && s.slice(0, -1).every((w, i) => w === words[i]),
          )
          .map((s) => s[s.length - 1] as string);
  // U12 "We're at/in the …": the place table above adds the swaps the bank's
  // own frames cannot express ("We're at the beach" → "We're at the park").
  if (words[0] === "We're" && words.length === 4) {
    raw.push(...(PLACE_COMPAT[words[1] as string] ?? []));
  }
  return [...new Set(raw)].filter((w) => w !== last);
}

/** Possible (position, replacement) pairs for the verb-colour form. */
function verbColourCandidates(
  words: readonly string[],
  isQuestionBank: boolean,
): { index: number; replacement: string }[] {
  const out: { index: number; replacement: string }[] = [];
  words.forEach((word, index) => {
    const replacement = VERB_SWAPS[word];
    if (replacement) out.push({ index, replacement });
    // can↔can't only in declarative sentences (bank 1): a negative question
    // would read as a trick, not a listening check.
    if (!isQuestionBank && word === 'can') out.push({ index, replacement: "can't" });
    if (!isQuestionBank && word === "can't") out.push({ index, replacement: 'can' });
  });
  return out;
}

/** Every one-word distractor `words` can build, with its form attached. */
function distractorOptions(
  words: readonly string[],
  bank: readonly (readonly string[])[],
  mode: SwapMode,
  isQuestionBank: boolean,
): { text: string; form: SwapForm }[] {
  const sentence = words.join(' ');
  const out: { text: string; form: SwapForm }[] = [];
  for (const candidate of nounCandidates(words, bank, mode)) {
    const swapped = [...words];
    swapped[swapped.length - 1] = candidate;
    out.push({ text: swapped.join(' '), form: 'noun' });
  }
  for (const { index, replacement } of verbColourCandidates(words, isQuestionBank)) {
    const swapped = [...words];
    swapped[index] = replacement;
    out.push({ text: swapped.join(' '), form: 'verb-colour' });
  }
  return out.filter((o) => o.text !== sentence);
}

interface SentenceBank {
  /** The sentence to use, when the stage pins it (a CEC letter stage). */
  readonly fixedWords: readonly string[] | null;
  readonly bank: readonly (readonly string[])[];
  readonly mode: SwapMode;
  readonly isQuestionBank: boolean;
}

function sentenceBank(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): SentenceBank {
  if (skillId.startsWith('en-look-')) {
    const match = UNIT_NO.exec(unit.title);
    // A review or daily round has no U number: draw a unit and a bank.
    const unitNo = match ? Number(match[1]) : 1 + Math.floor(rng() * 12);
    const isQuestionBank = match ? /Câu hỏi/.test(unit.title) : rng() < 0.5;
    const sentences = isQuestionBank
      ? LOOK_PATTERN_QUESTION_SENTENCES[unitNo]
      : LOOK_PATTERN_SENTENCES[unitNo];
    return {
      fixedWords: null,
      bank: (sentences ?? []).map((s) => s.words),
      mode: FREE_MODE_UNITS.has(unitNo) ? 'free' : 'frame',
      isQuestionBank,
    };
  }
  // R277: a CEC review stage drills the review bank, not the letter
  // sentences — a separate bank, all three templates flattened. Mode
  // 'frame': the templates have different frames, so only same-prefix last
  // words swap ("How many cats" never becomes "How many happy"). The
  // o-clock sentences stay in the bank but never draw: their last word is
  // always "o'clock", so they build no distractor and the generator's
  // usable filter skips them — they play as order-words instead.
  if (unit.kind === 'review') {
    return {
      fixedWords: null,
      bank: Object.values(CEC_REVIEW_SENTENCES).flat(),
      mode: 'frame',
      isQuestionBank: false,
    };
  }
  const letter = SINGLE_LETTER.test(unit.title)
    ? unit.title.toLowerCase()
    : pick(rng, Object.keys(CEC_LETTER_SENTENCES));
  return {
    fixedWords: CEC_LETTER_SENTENCES[letter] as readonly string[],
    bank: Object.values(CEC_LETTER_SENTENCES),
    mode: 'free',
    isQuestionBank: false,
  };
}

/**
 * R283/R284: punctuate a sentence by its own first word, not by its bank —
 * the CEC review bank mixes questions ("How many cats") and statements
 * ("I am happy"), and a bank-level flag punctuated the questions wrong
 * ("How many cats."). The opener list covers every question sentence in
 * every bank today (pinned by the table test in item-generators.test.ts)
 * plus the near-miss openers the reviewer listed (Has/Have/Where/Who/Did/
 * Will) so a new bank cannot repeat the mistake. Note "Where's" is its own
 * token: "Where is …" matches 'Where', "Where's …" matches "Where's".
 */
const QUESTION_OPENERS = new Set([
  'How',
  'What',
  'Is',
  'Are',
  'Do',
  'Does',
  'Can',
  'Has',
  'Have',
  'Where',
  "Where's",
  'Who',
  'Did',
  'Will',
]);

export function punctuateSentence(text: string): string {
  return QUESTION_OPENERS.has(text.split(' ')[0] as string) ? `${text}?` : `${text}.`;
}

export function listenSentenceItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const { fixedWords, bank, mode, isQuestionBank } = sentenceBank(skillId, unit, rng);
  // Tier 1: 2 choices; tier 2–3: 3 choices — unless the sentence can only
  // build one distractor (U12 "Từ mới"), when it stays at 2 choices.
  const needed = tier <= 1 ? 1 : 2;
  const usable = bank.filter(
    (words) => distractorOptions(words, bank, mode, isQuestionBank).length > 0,
  );
  if (usable.length === 0) {
    throw new Error(
      `listen-choose-sentence: no usable sentence for ${skillId} in stage ${unit.stage}`,
    );
  }
  const words = fixedWords ?? pick(rng, usable);
  const options = shuffle(
    rng,
    distractorOptions(words as readonly string[], bank, mode, isQuestionBank),
  );
  const distractors: string[] = [];
  for (const option of options) {
    if (distractors.length >= needed) break;
    if (!distractors.includes(option.text)) distractors.push(option.text);
  }
  const sentence = (words as readonly string[]).join(' ');
  // R271 nit: the choices show with punctuation — a question ends with '?',
  // a statement with '.' (punctuateSentence, R283/R284).
  return {
    kind: 'listen-choose-sentence',
    skillId,
    source: 'own',
    sentence: punctuateSentence(sentence),
    choices: shuffle(rng, [punctuateSentence(sentence), ...distractors.map(punctuateSentence)]),
  };
}
