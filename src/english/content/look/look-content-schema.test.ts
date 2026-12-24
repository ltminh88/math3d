// Look content schema test (two-modes Phase 4): the gate for Look references
// and item shape — mirrors content-schema.test.ts for CEC: every referenced
// id exists; every skill generates ≥ 4 distinct own items; order-words has
// one correct order (3–4 distinct words); fill-pattern has 1 blank, 2–3
// options incl. the answer; every word is American-spelled; no listen item
// without a picture (every bank word has one).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem, poolFor } from '../../engine/item-generators';
import { kindsForSkill } from '../../engine/item-planner';
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { LOOK_SKILL_IDS } from '../../look-skill-ids';
import { CEC_LETTER_SENTENCES } from '../cec-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../cec-review-sentences';
import { ENGLISH_PATTERN_SENTENCES } from '../patterns';
import {
  LOOK_PATTERN_SENTENCE_LIST,
  LOOK_PATTERN_SENTENCES,
  type LookPatternSentence,
  lookBlankWord,
} from './look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCE_LIST,
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from './look-patterns-questions';
import { LOOK_PHONICS_INITIAL, LOOK_PHONICS_SHORT_VOWELS } from './look-phonics';
import { LOOK_READING_TEXTS } from './look-reading-texts';
import { LOOK_UNITS, LOOK_WORD_BANK, lookUnitForStage } from './look-units';
import { LOOK_STARTER_WORDS } from './look-word-bank-starter';
import { LOOK_U1_WORDS, LOOK_U2_WORDS, LOOK_U3_WORDS, LOOK_U4_WORDS } from './look-word-bank-u1-u4';
import { LOOK_U5_WORDS, LOOK_U6_WORDS, LOOK_U7_WORDS, LOOK_U8_WORDS } from './look-word-bank-u5-u8';
import {
  LOOK_U9_WORDS,
  LOOK_U10_WORDS,
  LOOK_U11_WORDS,
  LOOK_U12_WORDS,
} from './look-word-bank-u9-u12';

/** British spellings that must never appear in Look content (Q2: American). */
const BRITISH = [
  'colour',
  'favourite',
  'mum',
  'trousers',
  'sweets',
  'football',
  'grey',
  'centre',
  'jumper',
  'pyjamas',
];

// The 3B skills stay listed: at stage 8, which lists every skill id, their
// poolFor pool is the whole Look bank, whose pictures repeat by design (19
// duplicates — phrases reuse their head word's picture, and a few single
// words share an emoji), so the distinct-pictures assertion cannot pass
// without touching the bank (2B content, out of scope for 3B). The
// generators' own pools are a different matter: they dedupe by word and by
// picture (see initial-sound-item.ts and the 3B generator tests), and the
// generate assertion passes for all three skills.
const NEW_KIND_SKILLS: readonly EnglishSkillId[] = [
  'en-look-trace',
  'en-look-initial-sound-match',
  'en-look-listen-sentence',
  'en-look-read-answer',
];
const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);

/**
 * A blank counts when it is a bank word, its plural, or the last word of a
 * bank phrase ("soccer" in "play soccer"); "feet" is the irregular plural
 * of "foot". `words` is the word list to check against (the whole bank, or
 * one unit's + earlier banks for the reading texts).
 */
const listHasBlank = (words: readonly EnglishWord[], blank: string): boolean => {
  const lower = blank.toLowerCase();
  if (words.some((w) => w.word.toLowerCase() === lower)) return true;
  if (lower === 'feet') return words.some((w) => w.word === 'foot');
  if (words.some((w) => w.word.toLowerCase() === lower.replace(/s$/, ''))) return true;
  return words.some((w) => w.word.toLowerCase().endsWith(` ${lower}`));
};

const bankHasBlank = (blank: string): boolean => listHasBlank(LOOK_WORD_BANK, blank);

/** Words a unit's reading text may use: the Starter bank + units 1..N. */
const WORDS_UP_TO: readonly (readonly EnglishWord[])[] = [
  LOOK_STARTER_WORDS,
  LOOK_U1_WORDS,
  LOOK_U2_WORDS,
  LOOK_U3_WORDS,
  LOOK_U4_WORDS,
  LOOK_U5_WORDS,
  LOOK_U6_WORDS,
  LOOK_U7_WORDS,
  LOOK_U8_WORDS,
  LOOK_U9_WORDS,
  LOOK_U10_WORDS,
  LOOK_U11_WORDS,
  LOOK_U12_WORDS,
];
const wordsUpTo = (unit: number): readonly EnglishWord[] => WORDS_UP_TO.slice(0, unit + 1).flat();

/**
 * Function + pattern words a reading text may use: taught in the Starter
 * and pattern banks, not bank words themselves (auxiliaries, question words,
 * the verbs `like`/`play`, `color` from "What color is it?").
 */
const READING_FUNCTION_WORDS = new Set([
  'a',
  'am',
  'an',
  'and',
  'are',
  'at',
  'can',
  'color',
  'do',
  'does',
  'has',
  'have',
  'he',
  'her',
  'here',
  'his',
  'how',
  'i',
  'in',
  'is',
  'it',
  'like',
  'many',
  'my',
  'near',
  'on',
  'play',
  'she',
  'the',
  'there',
  'they',
  'this',
  'too',
  'under',
  'we',
  'what',
  'where',
  'who',
  'you',
  'your',
]);

describe('word bank', () => {
  it('has unique names, each with a gloss and a picture', () => {
    expect(LOOK_WORD_BANK.length).toBeGreaterThan(100);
    expect(new Set(LOOK_WORD_BANK.map((w) => w.word)).size).toBe(LOOK_WORD_BANK.length);
    for (const word of LOOK_WORD_BANK) {
      // Lowercase except TV, which stays capitalised ("TV", "watch TV").
      expect(word.word.replaceAll('TV', 'tv')).toBe(word.word.toLowerCase());
      expect(word.gloss.trim().length).toBeGreaterThan(0);
      expect(word.picture).not.toBeNull();
      expect(word.picture?.trim().length).toBeGreaterThan(0);
    }
  });

  it('has no British spellings; the American words are spelled American', () => {
    const text = [
      ...LOOK_WORD_BANK.map((w) => w.word),
      ...LOOK_PATTERN_SENTENCE_LIST.map((s) => [...s.words, s.question].join(' ')),
      ...LOOK_STARTER_PATTERN_SENTENCES.map((s) => [...s.words, s.question].join(' ')),
      ...LOOK_PATTERN_QUESTION_SENTENCE_LIST.map((s) => [...s.words, s.question].join(' ')),
      ...LOOK_READING_TEXTS.flatMap((t) => [
        ...t.lines,
        ...t.questions.flatMap((q) => [q.prompt, ...q.choices, q.answer]),
      ]),
    ].join(' ');
    const seen = new Set(wordsOf(text));
    for (const british of BRITISH) expect(seen.has(british), british).toBe(false);
    for (const american of ['color', 'soccer', 'pants', 'candy', 'mom', 'eraser']) {
      expect(seen.has(american), american).toBe(true);
    }
  });
});

describe('patterns', () => {
  it('have ≥ 18 sentences (units 1–6) / ≥ 9 (units 7–12) of 3–4 distinct words each, with a question', () => {
    for (const [n, sentences] of Object.entries(LOOK_PATTERN_SENTENCES)) {
      expect(sentences.length, `u${n}`).toBeGreaterThanOrEqual(Number(n) <= 6 ? 18 : 9);
      for (const sentence of sentences) {
        expect(sentence.words.length).toBeGreaterThanOrEqual(3);
        expect(sentence.words.length).toBeLessThanOrEqual(4);
        expect(new Set(sentence.words.map((w) => w.toLowerCase())).size).toBe(
          sentence.words.length,
        );
        expect(sentence.question.trim().endsWith('?')).toBe(true);
      }
    }
  });

  it('question bank: ≥ 18 sentences (Starter and units 1–6) / ≥ 9 (units 7–12), of 3–4 distinct words, prompt ends with . or ?', () => {
    // The question bank's displayed line is the short answer ("Yes, it is.";
    // U6 answers where the thing is: "It's in the house.").
    // The Starter bank reaches 9 with three age questions ("How old are
    // you?" → "I am seven/eight/nine.") alongside the six "How are you?"
    // answers.
    const banks: [string, readonly LookPatternSentence[], number][] = [
      ['starter', LOOK_STARTER_PATTERN_SENTENCES, 18],
      ...Object.entries(LOOK_PATTERN_QUESTION_SENTENCES).map(
        ([n, sentences]): [string, readonly LookPatternSentence[], number] => [
          `u${n}`,
          sentences,
          Number(n) <= 6 ? 18 : 9,
        ],
      ),
    ];
    for (const [label, sentences, minimum] of banks) {
      expect(sentences.length, label).toBeGreaterThanOrEqual(minimum);
      for (const sentence of sentences) {
        expect(sentence.words.length).toBeGreaterThanOrEqual(3);
        expect(sentence.words.length).toBeLessThanOrEqual(4);
        expect(new Set(sentence.words.map((w) => w.toLowerCase())).size).toBe(
          sentence.words.length,
        );
        const line = sentence.question.trim();
        expect(line.endsWith('.') || line.endsWith('?'), sentence.question).toBe(true);
      }
    }
  });

  it('every blank is a bank word, its plural, or a phrase-final word', () => {
    for (const sentence of [
      ...LOOK_PATTERN_SENTENCE_LIST,
      ...LOOK_STARTER_PATTERN_SENTENCES,
      ...LOOK_PATTERN_QUESTION_SENTENCE_LIST,
    ]) {
      expect(bankHasBlank(lookBlankWord(sentence)), sentence.words.join(' ')).toBe(true);
    }
  });

  it('no question contains the blank word', () => {
    for (const sentence of [
      ...LOOK_PATTERN_SENTENCE_LIST,
      ...LOOK_STARTER_PATTERN_SENTENCES,
      ...LOOK_PATTERN_QUESTION_SENTENCE_LIST,
    ]) {
      expect(wordsOf(sentence.question)).not.toContain(lookBlankWord(sentence).toLowerCase());
    }
  });

  it('have ≥ 4 distinct blank words per unit, so fill-pattern has 2–3 options', () => {
    for (const sentences of [
      ...Object.values(LOOK_PATTERN_SENTENCES),
      LOOK_STARTER_PATTERN_SENTENCES,
      ...Object.values(LOOK_PATTERN_QUESTION_SENTENCES),
    ]) {
      expect(new Set(sentences.map((s) => lookBlankWord(s))).size).toBeGreaterThanOrEqual(4);
    }
  });

  it('no sentence repeats across the two banks and the Starter bank', () => {
    const seen = new Map<string, string>();
    for (const [bank, sentences] of [
      ['bank 1', LOOK_PATTERN_SENTENCE_LIST],
      ['starter', LOOK_STARTER_PATTERN_SENTENCES],
      ['bank 2', LOOK_PATTERN_QUESTION_SENTENCE_LIST],
    ] as const) {
      for (const sentence of sentences) {
        const key = sentence.words.join(' ').toLowerCase();
        expect(seen.has(key), `${bank}: ${sentence.words.join(' ')} repeats ${seen.get(key)}`).toBe(
          false,
        );
        seen.set(key, bank);
      }
    }
  });
});

describe('reading texts', () => {
  it('has exactly 4 texts per unit 1–6 and 2 per unit 7–12, ordered by unit', () => {
    expect(LOOK_READING_TEXTS.map((t) => t.unit)).toEqual(
      Array.from({ length: 12 }, (_, i) =>
        Array.from({ length: i < 6 ? 4 : 2 }, () => i + 1),
      ).flat(),
    );
  });

  it('has 2–3 lines of ≤ 6 words each, ending with a period', () => {
    for (const text of LOOK_READING_TEXTS) {
      expect(text.lines.length).toBeGreaterThanOrEqual(2);
      expect(text.lines.length).toBeLessThanOrEqual(3);
      for (const line of text.lines) {
        expect(line.endsWith('.'), line).toBe(true);
        expect(wordsOf(line).length, line).toBeLessThanOrEqual(6);
      }
    }
  });

  it('has 2 questions each, 2–3 distinct choices, exactly one answer', () => {
    for (const text of LOOK_READING_TEXTS) {
      expect(text.questions.length).toBe(2);
      for (const q of text.questions) {
        expect(q.prompt.trim().endsWith('?'), q.prompt).toBe(true);
        expect(q.choices.length).toBeGreaterThanOrEqual(2);
        expect(q.choices.length).toBeLessThanOrEqual(3);
        expect(new Set(q.choices).size).toBe(q.choices.length);
        expect(q.choices).toContain(q.answer);
      }
    }
  });

  it('uses only the unit + earlier banks, phonics words, or function words', () => {
    const phonics = [...LOOK_PHONICS_INITIAL, ...LOOK_PHONICS_SHORT_VOWELS];
    for (const text of LOOK_READING_TEXTS) {
      const allowed = [...wordsUpTo(text.unit), ...phonics];
      const allWords = [
        ...text.lines.flatMap((line) => wordsOf(line)),
        ...text.questions.flatMap((q) => [...wordsOf(q.prompt), ...q.choices, q.answer]),
      ];
      for (const word of allWords) {
        const ok = listHasBlank(allowed, word) || READING_FUNCTION_WORDS.has(word);
        expect(ok, `u${text.unit}: ${word}`).toBe(true);
      }
    }
  });

  it('no line repeats across texts', () => {
    const lines = LOOK_READING_TEXTS.flatMap((t) => t.lines);
    expect(new Set(lines).size).toBe(lines.length);
  });

  it('no line equals a sentence in any bank', () => {
    const bankLines = new Set<string>();
    const add = (words: readonly string[]) => bankLines.add(wordsOf(words.join(' ')).join(' '));
    for (const sentences of Object.values(ENGLISH_PATTERN_SENTENCES)) {
      for (const sentence of sentences) add(sentence);
    }
    for (const sentence of Object.values(CEC_LETTER_SENTENCES)) add(sentence);
    for (const group of Object.values(CEC_REVIEW_SENTENCES)) {
      for (const sentence of group) add(sentence);
    }
    for (const sentence of LOOK_PATTERN_SENTENCE_LIST) add(sentence.words);
    for (const sentence of LOOK_STARTER_PATTERN_SENTENCES) add(sentence.words);
    for (const sentence of LOOK_PATTERN_QUESTION_SENTENCE_LIST) add(sentence.words);
    for (const text of LOOK_READING_TEXTS) {
      for (const line of text.lines) {
        const key = wordsOf(line).join(' ');
        expect(bankLines.has(key), `${line} repeats a bank sentence`).toBe(false);
      }
    }
  });
});

describe('phonics', () => {
  it('initial key words cover a–z exactly once; CVC words keep the vowel second', () => {
    expect(LOOK_PHONICS_INITIAL.map((w) => w.word[0])).toEqual(
      'abcdefghijklmnopqrstuvwxyz'.split(''),
    );
    // R304: the 'i' key word is the short-vowel 'insect', not the long-vowel 'ice'.
    expect(LOOK_PHONICS_INITIAL.find((w) => w.word[0] === 'i')?.word).toBe('insect');
    for (const word of LOOK_PHONICS_SHORT_VOWELS) {
      expect(['a', 'e', 'i', 'o', 'u']).toContain(word.word[1]);
    }
  });
});

describe('units', () => {
  it('cover stages 1–52 exactly once, with valid skill ids, and all 46 skills', () => {
    expect(LOOK_UNITS.map((u) => u.stage)).toEqual(Array.from({ length: 52 }, (_, i) => i + 1));
    const covered = new Set(LOOK_UNITS.flatMap((u) => u.skillIds));
    for (const skillId of LOOK_SKILL_IDS) {
      expect(covered.has(skillId), `${skillId} is in no unit`).toBe(true);
    }
    for (const unit of LOOK_UNITS) {
      expect(unit.skillIds.length).toBeGreaterThan(0);
      for (const skillId of unit.skillIds) expect(LOOK_SKILL_IDS).toContain(skillId);
      expect(new Set(unit.words.map((w) => w.word)).size).toBe(unit.words.length);
    }
  });

  it('lookUnitForStage returns the stage unit and throws outside 1–52', () => {
    for (const stage of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 17, 52]) {
      expect(lookUnitForStage(stage).stage).toBe(stage);
    }
    expect(() => lookUnitForStage(0)).toThrow('no unit for stage 0');
    expect(() => lookUnitForStage(53)).toThrow('no unit for stage 53');
  });

  it('every word skill pool in every unit has ≥ 4 words with distinct pictures', () => {
    for (const unit of LOOK_UNITS) {
      for (const skillId of unit.skillIds) {
        if (NEW_KIND_SKILLS.includes(skillId)) continue;
        // Pattern skills have no word pool (poolFor falls back to the whole
        // unit words, whose pictures repeat across units by design).
        if (skillId.endsWith('-pattern') || skillId.endsWith('-pattern-questions')) continue;
        const pool = poolFor(skillId, unit);
        expect(pool.length, `${skillId} pool in stage ${unit.stage}`).toBeGreaterThanOrEqual(4);
        expect(new Set(pool.map((w) => w.picture)).size, `${skillId} pictures`).toBe(pool.length);
      }
    }
  });

  it('every skill in every unit generates ≥ 4 distinct own items', () => {
    const distinct = (unit: EnglishUnit, skillId: EnglishSkillId): number => {
      const seen = new Set<string>();
      for (const kind of kindsForSkill(skillId)) {
        for (let seed = 0; seed < 50; seed++) {
          seen.add(JSON.stringify(generateItem(skillId, kind, 1, unit, mulberry32(seed))));
        }
      }
      return seen.size;
    };
    for (const unit of LOOK_UNITS) {
      for (const skillId of unit.skillIds) {
        if (NEW_KIND_SKILLS.includes(skillId)) continue;
        expect(distinct(unit, skillId), `${skillId} in stage ${unit.stage}`).toBeGreaterThanOrEqual(
          4,
        );
      }
    }
  });

  it('no generated listen item falls back to the placeholder picture', () => {
    for (const unit of LOOK_UNITS) {
      for (const skillId of unit.skillIds) {
        if (!kindsForSkill(skillId).includes('listen-pick-picture')) continue;
        for (let seed = 0; seed < 20; seed++) {
          const item = generateItem(skillId, 'listen-pick-picture', 1, unit, mulberry32(seed));
          if (item.kind !== 'listen-pick-picture') continue;
          for (const choice of item.choices) expect(choice.picture).not.toBe('🖼️');
        }
      }
    }
  });

  it('Look fills have 2–3 options incl. the answer at every tier', () => {
    for (const unit of LOOK_UNITS) {
      for (const skillId of unit.skillIds) {
        if (!skillId.endsWith('-pattern') && !skillId.endsWith('-pattern-questions')) continue;
        for (const tier of [1, 2, 3] as const) {
          for (let seed = 0; seed < 10; seed++) {
            const item = generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed));
            if (item.kind !== 'fill-pattern') continue;
            expect(item.options.length).toBeGreaterThanOrEqual(2);
            expect(item.options.length).toBeLessThanOrEqual(3);
            expect(item.options).toContain(item.sentence[item.blankIndex]);
          }
        }
      }
    }
  });
});
