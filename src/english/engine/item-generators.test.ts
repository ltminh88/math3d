import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { englishClipUrl } from '../content/audio-map';
import { CEC_LETTER_SENTENCES } from '../content/cec-letter-sentences';
import { CEC_MORE_LETTER_SENTENCES } from '../content/cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../content/cec-review-sentences';
import { englishClipUrlLook } from '../content/look/audio-map-look';
import { LOOK_PATTERN_SENTENCES } from '../content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../content/look/look-patterns-questions';
import { keyWordForLetter } from '../content/look/look-phonics';
import { LOOK_READING_TEXTS, lookReadingTextsForUnit } from '../content/look/look-reading-texts';
import { LOOK_SKILL_WORDS, lookUnitForStage } from '../content/look/look-units';
import { newKindStageSkills } from '../content/new-kind-stage-skills';
import { ENGLISH_PATTERN_SENTENCES } from '../content/patterns';
import { SEED_UNIT_1 } from '../content/seed-unit-1';
import { ENGLISH_TOPIC_WORDS } from '../content/topics';
import { ENGLISH_UNITS, unitForStage } from '../content/units';
import type { EnglishItem, EnglishPattern, EnglishSkillId, EnglishUnit } from '../english-types';
import { SYNTHETIC_PACK } from '../fixtures/synthetic-pack';
import { CONFUSABLE_LETTER, generateItem, poolFor } from './item-generators';
import {
  initialSoundItem,
  initialSoundOf,
  isAnswerWord,
  isDistractorWord,
  isHumanWord,
  soundOfLetter,
} from './items/initial-sound-item';
import { punctuateSentence } from './items/listen-sentence-item';
import { noIsValid, yesNoQuestion } from './items/read-answer-item';

const gen = (seed: number) => mulberry32(seed);

describe('generateItem', () => {
  it('letter-pick tier 1 has 3 choices with the answer, tier 2 has 4', () => {
    for (let seed = 0; seed < 20; seed++) {
      const t1 = generateItem('en-letters-a-d', 'letter-pick', 1, SEED_UNIT_1, gen(seed));
      expect(t1.kind).toBe('letter-pick');
      if (t1.kind !== 'letter-pick') continue;
      expect(t1.choices).toHaveLength(3);
      expect(t1.choices).toContain(t1.answer);
      expect(t1.answer).toBe(t1.prompt[0]);
      const t2 = generateItem('en-letters-a-d', 'letter-pick', 2, SEED_UNIT_1, gen(seed));
      if (t2.kind !== 'letter-pick') continue;
      expect(t2.choices).toHaveLength(4);
      expect(t2.choices).toContain(t2.answer);
    }
  });

  it('letter-pick tier 2 includes the confusable letter for b/d/p/q answers', () => {
    let checked = 0;
    for (let seed = 0; seed < 40; seed++) {
      const item = generateItem('en-letters-a-d', 'letter-pick', 2, SEED_UNIT_1, gen(seed));
      if (item.kind !== 'letter-pick') continue;
      const confusable = CONFUSABLE_LETTER[item.answer];
      if (!confusable) continue;
      expect(item.choices).toContain(confusable);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('letter-pick never draws a phrase (R241)', () => {
    // A unit whose e–h pool holds two phrases next to two single words: the
    // prompt must always be a single word, never "eat breakfast" as the E word.
    const phraseUnit: EnglishUnit = {
      id: 'phrase-unit',
      stage: 2,
      title: 'E–H',
      skillIds: ['en-letters-e-h', 'en-sounds-e-h'],
      words: [
        { word: 'eat breakfast', gloss: 'ăn sáng', picture: '🍳' },
        { word: 'egg', gloss: 'quả trứng', picture: '🥚' },
        { word: 'ear', gloss: 'tai', picture: '👂' },
        { word: 'go to school', gloss: 'đi học', picture: '🚶' },
      ],
      items: [],
    };
    for (let seed = 1; seed <= 30; seed++) {
      const item = generateItem('en-sounds-e-h', 'letter-pick', 1, phraseUnit, gen(seed));
      expect(item.kind).toBe('letter-pick');
      if (item.kind !== 'letter-pick') continue;
      expect(item.prompt).not.toContain(' ');
      expect(item.answer).toBe(item.prompt[0]);
    }
  });

  it('alphabet-order picks the next letter as the answer', () => {
    for (let seed = 0; seed < 10; seed++) {
      const item = generateItem('en-alphabet-order', 'letter-pick', 1, SEED_UNIT_1, gen(seed));
      if (item.kind !== 'letter-pick') continue;
      expect(item.prompt).toMatch(/^[a-y]$/);
      expect(item.answer).toBe(String.fromCharCode(item.prompt.charCodeAt(0) + 1));
      expect(item.choices).toContain(item.answer);
    }
  });

  it('trace-letter takes the letter from the single-letter unit title', () => {
    const lower = generateItem('en-trace-lower', 'trace-letter', 1, unitForStage(10), gen(1));
    expect(lower).toEqual({
      kind: 'trace-letter',
      skillId: 'en-trace-lower',
      source: 'own',
      letter: 'a',
      case: 'lower',
    });
    const upper = generateItem('en-trace-upper', 'trace-letter', 1, unitForStage(10), gen(1));
    expect(upper).toMatchObject({ kind: 'trace-letter', letter: 'A', case: 'upper' });
  });

  it('trace-letter draws a letter by rng from a review unit', () => {
    for (let seed = 0; seed < 10; seed++) {
      const item = generateItem('en-trace-lower', 'trace-letter', 1, unitForStage(15), gen(seed));
      expect(item).toMatchObject({ kind: 'trace-letter', case: 'lower' });
      if (item.kind !== 'trace-letter') continue;
      expect(item.letter).toMatch(/^[a-z]$/);
    }
    const look = generateItem('en-look-trace', 'trace-letter', 1, lookUnitForStage(17), gen(2));
    expect(look).toMatchObject({ kind: 'trace-letter', case: 'lower' });
    if (look.kind !== 'trace-letter') return;
    expect(look.letter).toMatch(/^[a-z]$/);
  });

  it('listen-pick-picture tier 1 has 3 choices, tier 3 has 4 and listenOnly', () => {
    const t1 = generateItem('en-words-a-d', 'listen-pick-picture', 1, SEED_UNIT_1, gen(3));
    expect(t1.kind).toBe('listen-pick-picture');
    if (t1.kind !== 'listen-pick-picture') return;
    expect(t1.choices).toHaveLength(3);
    expect(t1.choices.map((c) => c.word)).toContain(t1.word);
    expect(t1.listenOnly).toBeUndefined();
    const t3 = generateItem('en-words-a-d', 'listen-pick-picture', 3, SEED_UNIT_1, gen(3));
    if (t3.kind !== 'listen-pick-picture') return;
    expect(t3.choices).toHaveLength(4);
    expect(t3.listenOnly).toBe(true);
  });

  it('match-pairs has 3 unique pairs', () => {
    const item = generateItem('en-words-a-d', 'match-pairs', 1, SEED_UNIT_1, gen(5));
    expect(item.kind).toBe('match-pairs');
    if (item.kind !== 'match-pairs') return;
    expect(item.pairs).toHaveLength(3);
    expect(new Set(item.pairs.map((p) => p.word)).size).toBe(3);
  });

  it('order-words builds a bank sentence in order, for every pattern', () => {
    // 2A: all 7 patterns draw their sentences from the pattern bank.
    const banks = ENGLISH_PATTERN_SENTENCES;
    for (const pattern of Object.keys(banks) as EnglishPattern[]) {
      const skillId: EnglishSkillId = `en-pattern-${pattern}`;
      for (let seed = 0; seed < 10; seed++) {
        const item = generateItem(skillId, 'order-words', 1, SEED_UNIT_1, gen(seed));
        expect(item.kind).toBe('order-words');
        if (item.kind !== 'order-words') continue;
        expect(banks[pattern as keyof typeof banks]).toContainEqual(item.words);
      }
    }
  });

  it('fill-pattern blanks the last word with 2/3/4 options by tier, from sibling sentences', () => {
    const counts = { 1: 2, 2: 3, 3: 4 } as const;
    for (const tier of [1, 2, 3] as const) {
      const item = generateItem('en-pattern-this-is', 'fill-pattern', tier, SEED_UNIT_1, gen(4));
      expect(item.kind).toBe('fill-pattern');
      if (item.kind !== 'fill-pattern') continue;
      expect(item.blankIndex).toBe(item.sentence.length - 1);
      expect(item.options).toHaveLength(counts[tier]);
      expect(item.options).toContain(item.sentence[item.blankIndex]);
      const siblings = new Set(ENGLISH_PATTERN_SENTENCES['this-is'].map((s) => s[s.length - 1]));
      for (const option of item.options) expect(siblings.has(option)).toBe(true);
    }
  });

  it('what-is items ask What is this/that, and the answer is "It is …"', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 20; seed++) {
      const ordered = generateItem('en-pattern-what-is', 'order-words', 1, SEED_UNIT_1, gen(seed));
      expect(ordered.kind).toBe('order-words');
      if (ordered.kind !== 'order-words') continue;
      expect(ordered.question).toMatch(/^What is (this|that)\?$/);
      expect(ordered.words.slice(0, 2)).toEqual(['It', 'is']);
      if (ordered.question) seen.add(ordered.question);
      const filled = generateItem('en-pattern-what-is', 'fill-pattern', 1, SEED_UNIT_1, gen(seed));
      expect(filled.kind).toBe('fill-pattern');
      if (filled.kind !== 'fill-pattern') continue;
      expect(filled.question).toMatch(/^What is (this|that)\?$/);
      expect(filled.sentence.slice(0, 2)).toEqual(['It', 'is']);
      if (filled.question) seen.add(filled.question);
    }
    expect(seen).toEqual(new Set(['What is this?', 'What is that?']));
  });

  it('is deterministic per seed', () => {
    const a = generateItem('en-words-a-d', 'listen-pick-picture', 1, SEED_UNIT_1, gen(11));
    const b = generateItem('en-words-a-d', 'listen-pick-picture', 1, SEED_UNIT_1, gen(11));
    expect(a).toEqual(b);
  });

  it('throws for a kind the skill cannot make', () => {
    expect(() => generateItem('en-letters-a-d', 'order-words', 1, SEED_UNIT_1, gen(1))).toThrow(
      'cannot make',
    );
  });

  it('topic skills only serve their own topic words', () => {
    for (let seed = 0; seed < 20; seed++) {
      const unit2 = unitForStage(2);
      const animal = generateItem('en-topic-animals', 'listen-pick-picture', 1, unit2, gen(seed));
      expect(animal.kind).toBe('listen-pick-picture');
      if (animal.kind !== 'listen-pick-picture') continue;
      for (const choice of animal.choices) {
        expect(ENGLISH_TOPIC_WORDS.animals).toContain(choice.word);
      }
      const food = generateItem('en-topic-food', 'match-pairs', 1, unit2, gen(seed));
      expect(food.kind).toBe('match-pairs');
      if (food.kind !== 'match-pairs') continue;
      for (const pair of food.pairs) {
        expect(ENGLISH_TOPIC_WORDS.food).toContain(pair.word);
      }
    }
  });

  it('block skills only serve words starting in their block', () => {
    for (let seed = 0; seed < 20; seed++) {
      const item = generateItem(
        'en-words-e-h',
        'listen-pick-picture',
        1,
        unitForStage(2),
        gen(seed),
      );
      if (item.kind !== 'listen-pick-picture') continue;
      expect(item.word[0]).toMatch(/[e-h]/);
    }
  });

  it('generates from the synthetic pack items shape too (validator guard)', () => {
    // The fixture proves the pack contract; the generator reads units, so this
    // just pins the fixture's items as valid EnglishItems.
    for (const item of SYNTHETIC_PACK.items as readonly EnglishItem[]) {
      expect(item.source).toBe('pack');
    }
  });

  it('Look word skills only serve their own unit words', () => {
    const unit2 = lookUnitForStage(2);
    const u1Names = new Set(LOOK_SKILL_WORDS['en-look-u1-words']?.map((w) => w.word));
    const u2Names = new Set(LOOK_SKILL_WORDS['en-look-u2-words']?.map((w) => w.word));
    for (let seed = 0; seed < 20; seed++) {
      const item = generateItem('en-look-u1-words', 'listen-pick-picture', 1, unit2, gen(seed));
      if (item.kind !== 'listen-pick-picture') continue;
      for (const choice of item.choices) expect(u1Names.has(choice.word)).toBe(true);
      const pairs = generateItem('en-look-u2-words', 'match-pairs', 1, unit2, gen(seed));
      if (pairs.kind !== 'match-pairs') continue;
      for (const pair of pairs.pairs) expect(u2Names.has(pair.word)).toBe(true);
    }
    expect(poolFor('en-look-u1-words', unit2).length).toBe(
      LOOK_SKILL_WORDS['en-look-u1-words']?.length,
    );
  });

  it('Look order-words builds a bank sentence of ≤ 4 tiles with its question', () => {
    for (let n = 1; n <= 12; n++) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      const bank = LOOK_PATTERN_SENTENCES[n] ?? [];
      for (let seed = 0; seed < 10; seed++) {
        const item = generateItem(skillId, 'order-words', 1, lookUnitForStage(8), gen(seed));
        expect(item.kind).toBe('order-words');
        if (item.kind !== 'order-words') continue;
        expect(item.words.length).toBeGreaterThanOrEqual(3);
        expect(item.words.length).toBeLessThanOrEqual(4);
        expect(bank.map((s) => s.words)).toContainEqual(item.words);
        const sentence = bank.find((s) => s.words.join(' ') === item.words.join(' '));
        expect(item.question).toBe(sentence?.question);
      }
    }
  });

  it('Look fill-pattern blanks the last word with 2 options at tier 1, 3 at tier 2–3', () => {
    for (const tier of [1, 2, 3] as const) {
      const item = generateItem(
        'en-look-u1-pattern',
        'fill-pattern',
        tier,
        lookUnitForStage(8),
        gen(4),
      );
      expect(item.kind).toBe('fill-pattern');
      if (item.kind !== 'fill-pattern') continue;
      expect(item.blankIndex).toBe(item.sentence.length - 1);
      expect(item.options).toHaveLength(tier === 1 ? 2 : 3);
      expect(item.options).toContain(item.sentence[item.blankIndex]);
      expect(item.question).toBe("What's this?");
    }
  });

  it('Look short-vowel letter-pick blanks the middle vowel (c_t) with vowel choices', () => {
    for (let seed = 0; seed < 20; seed++) {
      const item = generateItem(
        'en-look-phonics-short-vowels',
        'letter-pick',
        1,
        lookUnitForStage(5),
        gen(seed),
      );
      if (item.kind !== 'letter-pick') continue;
      expect(item.prompt).toMatch(/^[a-z]_[a-z]+$/);
      expect(['a', 'e', 'i', 'o', 'u']).toContain(item.answer);
      expect(item.choices).toHaveLength(3);
      for (const choice of item.choices) expect(['a', 'e', 'i', 'o', 'u']).toContain(choice);
      expect(item.choices).toContain(item.answer);
    }
  });

  it('Look phonics-initial letter-pick drills the stage letter range', () => {
    for (let seed = 0; seed < 20; seed++) {
      const item = generateItem(
        'en-look-phonics-initial',
        'letter-pick',
        1,
        lookUnitForStage(2),
        gen(seed),
      );
      if (item.kind !== 'letter-pick') continue;
      expect(item.prompt[0]).toMatch(/[a-h]/);
      expect(item.answer).toBe(item.prompt[0]);
    }
    expect(poolFor('en-look-phonics-initial', lookUnitForStage(3)).length).toBe(8);
    expect(poolFor('en-look-phonics-short-vowels', lookUnitForStage(6)).length).toBe(12);
  });
});

describe('generateItem for the four expansion kinds', () => {
  it('trace-letter is written by 3A; the 3B kinds generate now', () => {
    const unit = unitForStage(8);
    // 3A wrote the generator: a stage-8 unit has no single-letter title, so
    // the letter is drawn by rng (see the trace-letter tests above).
    const traced = generateItem('en-trace-lower', 'trace-letter', 1, unit, gen(0));
    expect(traced.kind).toBe('trace-letter');
    // 3B wrote the generators: a stage-8 unit has no single-letter title and
    // no U number, so the letter / sentence / unit are drawn by rng instead.
    const sounded = generateItem('en-initial-sound-match', 'same-initial-sound', 1, unit, gen(0));
    expect(sounded.kind).toBe('same-initial-sound');
    const heard = generateItem('en-listen-sentence', 'listen-choose-sentence', 1, unit, gen(0));
    expect(heard.kind).toBe('listen-choose-sentence');
    const read = generateItem(
      'en-look-read-answer',
      'read-and-answer',
      1,
      lookUnitForStage(8),
      gen(0),
    );
    expect(read.kind).toBe('read-and-answer');
  });
});

// The 26 CEC single-letter stages, in stage order.
const LETTER_STAGES = [
  10, 11, 12, 13, 16, 17, 18, 19, 22, 23, 24, 25, 28, 29, 30, 31, 34, 35, 36, 37, 40, 41, 42, 43,
  46, 47,
] as const;
// Look W/P stages (one listen-sentence skill) and R stages (read-and-answer).
const LOOK_LISTEN_STAGES = [
  11, 12, 14, 15, 18, 19, 21, 22, 25, 26, 28, 29, 32, 33, 35, 36, 39, 40, 42, 43, 46, 47, 49, 50,
] as const;
const LOOK_READ_STAGES = [13, 16, 20, 23, 27, 30, 34, 37, 41, 44, 48, 51] as const;
const LOOK_REVIEW_STAGES = [17, 24, 31, 38, 45, 52] as const;

/** Words differing between two sentences of the same length (Infinity when the lengths differ). */
const diffWords = (a: string, b: string): number => {
  const aw = a.split(' ');
  const bw = b.split(' ');
  if (aw.length !== bw.length) return Number.POSITIVE_INFINITY;
  return aw.filter((w, i) => w !== bw[i]).length;
};

describe('generateItem for the three 3B kinds', () => {
  it('listen-choose-sentence: the CEC letter sentence, 2–3 choices, each distractor one word off', () => {
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      const letter = unit.title.toLowerCase();
      const sentences = [
        CEC_LETTER_SENTENCES[letter] as readonly string[],
        ...(CEC_MORE_LETTER_SENTENCES[letter] ?? []),
      ].map((words) => `${words.join(' ')}.`);
      for (let seed = 0; seed < 5; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-listen-sentence',
            'listen-choose-sentence',
            tier,
            unit,
            gen(seed * 10 + tier),
          );
          expect(item.kind).toBe('listen-choose-sentence');
          if (item.kind !== 'listen-choose-sentence') continue;
          // R271 nit: choices show with punctuation (a statement ends '.').
          expect(sentences).toContain(item.sentence);
          expect(item.sentence.split(' ').length).toBeLessThanOrEqual(6);
          expect(item.choices).toContain(item.sentence);
          expect(item.choices.length).toBeGreaterThanOrEqual(2);
          expect(item.choices.length).toBeLessThanOrEqual(3);
          expect(new Set(item.choices).size).toBe(item.choices.length);
          for (const choice of item.choices) {
            if (choice === item.sentence) continue;
            expect(diffWords(choice, item.sentence)).toBe(1);
          }
        }
      }
    }
  });

  it('listen-choose-sentence: both forms appear across seeds (CEC letter + U10)', () => {
    const forms = new Set<string>();
    const classify = (sentence: string, choice: string): string =>
      choice.split(' ').findIndex((w, i) => w !== sentence.split(' ')[i]) ===
      sentence.split(' ').length - 1
        ? 'noun'
        : 'verb-colour';
    for (const stage of LETTER_STAGES) {
      for (let seed = 0; seed < 10; seed++) {
        const item = generateItem(
          'en-listen-sentence',
          'listen-choose-sentence',
          2,
          unitForStage(stage),
          gen(seed),
        );
        if (item.kind !== 'listen-choose-sentence') continue;
        for (const choice of item.choices) {
          if (choice !== item.sentence) forms.add(classify(item.sentence, choice));
        }
      }
    }
    for (let seed = 0; seed < 40; seed++) {
      const item = generateItem(
        'en-look-listen-sentence',
        'listen-choose-sentence',
        2,
        lookUnitForStage(42),
        gen(seed),
      );
      if (item.kind !== 'listen-choose-sentence') continue;
      for (const choice of item.choices) {
        if (choice !== item.sentence) forms.add(classify(item.sentence, choice));
      }
    }
    expect(forms).toEqual(new Set(['noun', 'verb-colour']));
  });

  it('listen-choose-sentence: every Look W/P stage generates, 2–3 choices, one word off', () => {
    for (const stage of LOOK_LISTEN_STAGES) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 10; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-look-listen-sentence',
            'listen-choose-sentence',
            tier,
            unit,
            gen(seed * 10 + tier),
          );
          expect(item.kind).toBe('listen-choose-sentence');
          if (item.kind !== 'listen-choose-sentence') continue;
          expect(item.sentence.split(' ').length).toBeLessThanOrEqual(6);
          expect(item.choices).toContain(item.sentence);
          expect(item.choices.length).toBeGreaterThanOrEqual(2);
          expect(item.choices.length).toBeLessThanOrEqual(3);
          expect(new Set(item.choices).size).toBe(item.choices.length);
          for (const choice of item.choices) {
            if (choice === item.sentence) continue;
            expect(diffWords(choice, item.sentence)).toBe(1);
          }
        }
      }
    }
  });

  it('listen-choose-sentence: U12 "Từ mới" has five usable sentences, each stays at 2 choices', () => {
    // A sentence is usable when another sentence differs from it by exactly
    // one word. "Let's play basketball." gives old "Let's play soccer." a
    // one-word sibling; "We're at the beach" pairs with "We're at the park".
    // The other "Let's …" sentences still cannot build a one-word distractor.
    const expected: Record<string, string[]> = {
      "Let's play basketball.": ["Let's play basketball.", "Let's play soccer."],
      "Let's play soccer.": ["Let's play basketball.", "Let's play soccer."],
      "We're at the beach.": ["We're at the beach.", "We're at the park."],
      "We're in the garden.": ["We're in the garden.", "We're in the park."],
      "We're in the park.": ["We're in the garden.", "We're in the park."],
    };
    const seen = new Set<string>();
    for (let seed = 0; seed < 20; seed++) {
      for (const tier of [1, 2, 3] as const) {
        const item = generateItem(
          'en-look-listen-sentence',
          'listen-choose-sentence',
          tier,
          lookUnitForStage(49),
          gen(seed),
        );
        expect(item.kind).toBe('listen-choose-sentence');
        if (item.kind !== 'listen-choose-sentence') continue;
        seen.add(item.sentence);
        const want = expected[item.sentence];
        expect(Object.keys(expected)).toContain(item.sentence);
        expect(want).toBeDefined();
        expect([...item.choices].sort()).toEqual([...(want ?? [])].sort());
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(expected).sort());
  });

  it('read-and-answer: one text, one of its two questions, choices shuffled', () => {
    for (const [index, stage] of LOOK_READ_STAGES.entries()) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 20; seed++) {
        const item = generateItem('en-look-read-answer', 'read-and-answer', 1, unit, gen(seed));
        expect(item.kind).toBe('read-and-answer');
        if (item.kind !== 'read-and-answer') continue;
        const text = lookReadingTextsForUnit(index + 1).find((t) => t.lines === item.text);
        expect(text, `stage ${stage}: ${item.text.join(' ')}`).toBeDefined();
        if (!text) continue;
        const wh = text.questions.find((q) => q.prompt === item.question);
        if (wh) {
          expect([...item.choices].sort()).toEqual([...wh.choices].sort());
          expect(item.answer).toBe(wh.answer);
        } else {
          // Yes/no form: choices are Yes/No, and the question derives from
          // one of the text's own questions (see the derivation test below).
          expect([...item.choices].sort()).toEqual(['No', 'Yes']);
          expect(['Yes', 'No']).toContain(item.answer);
          const derived = text.questions.flatMap((q) =>
            q.choices.map((word) => yesNoQuestion(q.prompt, word)),
          );
          expect(derived).toContain(item.question);
        }
      }
    }
  });

  it('read-and-answer: both forms appear across seeds', () => {
    const forms = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const item = generateItem(
        'en-look-read-answer',
        'read-and-answer',
        1,
        lookUnitForStage(13),
        gen(seed),
      );
      if (item.kind !== 'read-and-answer') continue;
      forms.add([...item.choices].sort().join('/') === 'No/Yes' ? 'yes-no' : 'wh');
    }
    expect(forms).toEqual(new Set(['wh', 'yes-no']));
  });

  it('yesNoQuestion derives a grammatical yes/no question for every reading question', () => {
    // [prompt, answer, yes-question, no-question from the first wrong choice]
    const expected: [string, string, string, string][] = [
      ['What color is the bag?', 'red', 'Is the bag red?', 'Is the bag blue?'],
      ['What is in the bag?', 'book', 'Is the book in the bag?', 'Is the bed in the bag?'],
      ['What is big and red?', 'ball', 'Is the ball big and red?', 'Is the doll big and red?'],
      ['What do I like?', 'ball', 'Do I like the ball?', 'Do I like the car?'],
      ['Who is a teacher?', 'he', 'Is he a teacher?', 'Is she a teacher?'],
      ['Who is a doctor?', 'she', 'Is she a doctor?', 'Is he a doctor?'],
      ['Who has a big bag?', 'mom', 'Does Mom have a big bag?', 'Does Dad have a big bag?'],
      ['What is big?', 'bag', 'Is the bag big?', 'Is the book big?'],
      ['How many hands do I have?', 'two', 'Do I have two hands?', 'Do I have three hands?'],
      ['What is big?', 'hand', 'Is the hand big?', 'Is the nose big?'],
      [
        'Where is the table?',
        'kitchen',
        'Is the table in the kitchen?',
        'Is the table in the bedroom?',
      ],
      [
        'What is in the kitchen?',
        'table',
        'Is the table in the kitchen?',
        'Is the garden in the kitchen?',
      ],
      ['What is big?', 'park', 'Is the park big?', 'Is the pen big?'],
      [
        'What is near the park?',
        'school',
        'Is the school near the park?',
        'Is the sun near the park?',
      ],
      ['What can the cow do?', 'run', 'Can the cow run?', 'Can the cow sing?'],
      ['What do I like?', 'cow', 'Do I like the cow?', 'Do I like the pig?'],
      ['What color is the dress?', 'blue', 'Is the dress blue?', 'Is the dress red?'],
      ['What do I like?', 'dress', 'Do I like the dress?', 'Do I like the shirt?'],
      ['What is white?', 'milk', 'Is the milk white?', 'Are the apples white?'],
      ['What do I like?', 'bread', 'Do I like bread?', 'Do I like fish?'],
      ['What is blue?', 'sea', 'Is the sea blue?', 'Is the sand blue?'],
      ['What do I like?', 'sea', 'Do I like the sea?', 'Do I like the sand?'],
      ['What do I play?', 'soccer', 'Do I play soccer?', 'Do I play bike?'],
      ['What do I like?', 'soccer', 'Do I like soccer?', 'Do I like basketball?'],
      ['What color is the pencil?', 'yellow', 'Is the pencil yellow?', 'Is the pencil green?'],
      [
        'Where is the eraser?',
        'lunchbox',
        'Is the eraser in the lunchbox?',
        'Is the eraser in the bag?',
      ],
      ['What color is the kite?', 'green', 'Is the kite green?', 'Is the kite red?'],
      ['What is in the box?', 'robot', 'Is the robot in the box?', 'Is the doll in the box?'],
      ['Who is a cook?', 'she', 'Is she a cook?', 'Is he a cook?'],
      ['What is big?', 'hat', 'Is the hat big?', 'Is the bag big?'],
      [
        'Who has a small dog?',
        'grandpa',
        'Does Grandpa have a small dog?',
        'Does Grandma have a small dog?',
      ],
      ['What color is the dog?', 'brown', 'Is the dog brown?', 'Is the dog black?'],
      ['How many fingers do I have?', 'ten', 'Do I have ten fingers?', 'Do I have four fingers?'],
      ['What is small?', 'nose', 'Is the nose small?', 'Is the hand small?'],
      [
        'Where is the lamp?',
        'bedroom',
        'Is the lamp in the bedroom?',
        'Is the lamp in the bathroom?',
      ],
      ['What is on the bed?', 'cat', 'Is the cat on the bed?', 'Is the dog on the bed?'],
      [
        'What is near the zoo?',
        'house',
        'Is the house near the zoo?',
        'Is the hospital near the zoo?',
      ],
      ['What is at the zoo?', 'tiger', 'Is the tiger at the zoo?', 'Is the car at the zoo?'],
      ['What can the horse do?', 'jump', 'Can the horse jump?', 'Can the horse fly?'],
      ['What color is the horse?', 'brown', 'Is the horse brown?', 'Is the horse white?'],
      [
        'Who has a pink scarf?',
        'grandma',
        'Does Grandma have a pink scarf?',
        'Does Mom have a pink scarf?',
      ],
      ['What color is the coat?', 'purple', 'Is the coat purple?', 'Is the coat black?'],
      ['How many eggs do I have?', 'two', 'Do I have two eggs?', 'Do I have four eggs?'],
      ['What color is the apple?', 'green', 'Is the apple green?', 'Is the apple red?'],
      ['What is on the sand?', 'crab', 'Is the crab on the sand?', 'Is the boat on the sand?'],
      ['What color is the bucket?', 'yellow', 'Is the bucket yellow?', 'Is the bucket green?'],
      ['Who has a big kite?', 'dad', 'Does Dad have a big kite?', 'Does Mom have a big kite?'],
      ['What is big?', 'kite', 'Is the kite big?', 'Is the ball big?'],
      ['What color is the ruler?', 'blue', 'Is the ruler blue?', 'Is the ruler red?'],
      ['What is in the bag?', 'ruler', 'Is the ruler in the bag?', 'Is the pen in the bag?'],
      ['What is big?', 'board', 'Is the board big?', 'Is the desk big?'],
      [
        'What is on the board?',
        'poster',
        'Is the poster on the board?',
        'Is the ruler on the board?',
      ],
      [
        'How many balloons do I have?',
        'three',
        'Do I have three balloons?',
        'Do I have two balloons?',
      ],
      ['What is big?', 'drum', 'Is the drum big?', 'Is the ball big?'],
      ['What is on the bike?', 'bear', 'Is the bear on the bike?', 'Is the doll on the bike?'],
      ['What color is the bike?', 'red', 'Is the bike red?', 'Is the bike blue?'],
      ['Who is a singer?', 'she', 'Is she a singer?', 'Is he a singer?'],
      ['Who is a driver?', 'he', 'Is he a driver?', 'Is she a driver?'],
      ['Who is a pilot?', 'she', 'Is she a pilot?', 'Is he a pilot?'],
      ['What color is the plane?', 'white', 'Is the plane white?', 'Is the plane blue?'],
      ['Who is a cook?', 'dad', 'Is Dad a cook?', 'Is Mom a cook?'],
      ['What color is the hat?', 'white', 'Is the hat white?', 'Is the hat black?'],
      [
        'How many brothers do I have?',
        'two',
        'Do I have two brothers?',
        'Do I have three brothers?',
      ],
      ['Who is a nurse?', 'mom', 'Is Mom a nurse?', 'Is Dad a nurse?'],
      ['What is small?', 'face', 'Is the face small?', 'Is the nose small?'],
      ['What color is the hair?', 'black', 'Is the hair black?', 'Is the hair brown?'],
      ['What is big?', 'foot', 'Is the foot big?', 'Is the hand big?'],
      ['How many ears do I have?', 'two', 'Do I have two ears?', 'Do I have four ears?'],
      ['Where is the TV?', 'bedroom', 'Is the TV in the bedroom?', 'Is the TV in the kitchen?'],
      [
        'Where is the mirror?',
        'bathroom',
        'Is the mirror in the bathroom?',
        'Is the mirror in the bedroom?',
      ],
      ['Where is the bed?', 'bedroom', 'Is the bed in the bedroom?', 'Is the bed in the bathroom?'],
      ['What is on the chair?', 'cat', 'Is the cat on the chair?', 'Is the clock on the chair?'],
      ['What is big?', 'library', 'Is the library big?', 'Is the park big?'],
      [
        'What is near my school?',
        'library',
        'Is the library near my school?',
        'Is the park near my school?',
      ],
      [
        'What is near the park?',
        'market',
        'Is the market near the park?',
        'Is the school near the park?',
      ],
      ['What do I like?', 'market', 'Do I like the market?', 'Do I like the park?'],
      ['What can the frog do?', 'jump', 'Can the frog jump?', 'Can the frog fly?'],
      ['What do I like?', 'frog', 'Do I like the frog?', 'Do I like the cow?'],
      ['What can the dog do?', 'swim', 'Can the dog swim?', 'Can the dog fly?'],
      ['What is small?', 'dog', 'Is the dog small?', 'Is the horse small?'],
      ['What color is the hat?', 'yellow', 'Is the hat yellow?', 'Is the hat red?'],
      ['What color is the coat?', 'green', 'Is the coat green?', 'Is the coat purple?'],
      [
        'Who has a red umbrella?',
        'mom',
        'Does Mom have a red umbrella?',
        'Does Dad have a red umbrella?',
      ],
      ['What color is the umbrella?', 'red', 'Is the umbrella red?', 'Is the umbrella blue?'],
      ['How many bananas do I have?', 'two', 'Do I have two bananas?', 'Do I have three bananas?'],
      ['What color is the cake?', 'pink', 'Is the cake pink?', 'Is the cake green?'],
      ['What is big?', 'tomato', 'Is the tomato big?', 'Is the apple big?'],
      ['What color is the tomato?', 'red', 'Is the tomato red?', 'Is the tomato green?'],
      ['What color is the swimsuit?', 'pink', 'Is the swimsuit pink?', 'Is the swimsuit blue?'],
      ['What is big?', 'sun', 'Is the sun big?', 'Is the crab big?'],
      ['What is on the sand?', 'turtle', 'Is the turtle on the sand?', 'Is the crab on the sand?'],
      ['What is small?', 'turtle', 'Is the turtle small?', 'Is the whale small?'],
      ['What do I play?', 'basketball', 'Do I play basketball?', 'Do I play soccer?'],
      ['What color is the ball?', 'orange', 'Is the ball orange?', 'Is the ball blue?'],
      [
        'Who has a blue bike?',
        'grandpa',
        'Does Grandpa have a blue bike?',
        'Does Dad have a blue bike?',
      ],
      ['What color is the bike?', 'blue', 'Is the bike blue?', 'Is the bike red?'],
    ];
    const all = LOOK_READING_TEXTS.flatMap((t) => t.questions);
    expect(all).toHaveLength(96);
    expect(expected).toHaveLength(96);
    const seen = new Set<string>();
    for (const [prompt, answer, yes, no] of expected) {
      const question = all.find((q) => q.prompt === prompt && q.answer === answer);
      expect(question, `${prompt} / ${answer}`).toBeDefined();
      if (!question) continue;
      seen.add(`${prompt}|${answer}`);
      expect(yesNoQuestion(prompt, answer)).toBe(yes);
      const firstWrong = question.choices.find((c) => c !== answer);
      expect(firstWrong).toBeDefined();
      expect(yesNoQuestion(prompt, firstWrong as string)).toBe(no);
      // Every usable word of every question derives a question about that word.
      const usableWrong =
        prompt.startsWith('Who is a ') && question
          ? question.choices.filter((c) => c === 'he' || c === 'she')
          : question.choices.filter((c) => c !== answer);
      for (const word of [answer, ...usableWrong]) {
        const derived = yesNoQuestion(prompt, word);
        expect(derived.endsWith('?')).toBe(true);
        expect(derived.toLowerCase()).toContain(word);
      }
    }
    expect(seen.size).toBe(96);
    expect(() => yesNoQuestion('Why is the sky blue?', 'blue')).toThrow('no yes/no pattern');
    // R271: "Does baby have…" takes 'the'.
    expect(yesNoQuestion('Who has a big bag?', 'baby')).toBe('Does the baby have a big bag?');
  });

  it('read-and-answer: "No" only when the text states the opposite (R271)', () => {
    // Direct rule: color, place and count are exclusive (the text states the
    // answer); "like" is a No only with an explicit "don't like" line; every
    // other shape never says No.
    const firstText = (unit: number) =>
      lookReadingTextsForUnit(unit)[0] as (typeof LOOK_READING_TEXTS)[number];
    const u1 = firstText(1);
    expect(noIsValid('What color is the bag?', 'blue', 'red', u1.lines)).toBe(true);
    expect(noIsValid('What is in the bag?', 'bed', 'book', u1.lines)).toBe(false);
    const u6 = firstText(6);
    expect(noIsValid('Where is the table?', 'bedroom', 'kitchen', u6.lines)).toBe(true);
    expect(noIsValid('What is in the kitchen?', 'garden', 'table', u6.lines)).toBe(false);
    const u5 = firstText(5);
    expect(noIsValid('How many hands do I have?', 'three', 'two', u5.lines)).toBe(true);
    expect(noIsValid('What is big?', 'nose', 'hand', u5.lines)).toBe(false);
    const u10 = firstText(10);
    expect(noIsValid('What do I like?', 'fish', 'bread', u10.lines)).toBe(false);
    expect(
      noIsValid('What do I like?', 'fish', 'bread', ['I like bread.', "I don't like fish."]),
    ).toBe(true);
    // Generated items: a "No" always traces back to a No-valid derivation.
    for (const [index, stage] of LOOK_READ_STAGES.entries()) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 40; seed++) {
        const item = generateItem('en-look-read-answer', 'read-and-answer', 1, unit, gen(seed));
        if (item.kind !== 'read-and-answer') continue;
        if (item.answer !== 'No') continue;
        const text = lookReadingTextsForUnit(index + 1).find((t) => t.lines === item.text);
        expect(text, `stage ${stage}: ${item.text.join(' ')}`).toBeDefined();
        if (!text) continue;
        const derived = text.questions.flatMap((q) =>
          q.choices
            .filter((c) => c !== q.answer)
            .map((word) => ({ q, word, derived: yesNoQuestion(q.prompt, word) })),
        );
        const hit = derived.find((d) => d.derived === item.question);
        expect(hit, `${item.question} has no derivation`).toBeDefined();
        if (!hit) continue;
        expect(noIsValid(hit.q.prompt, hit.word, hit.q.answer, text.lines)).toBe(true);
      }
    }
  });

  it('same-initial-sound: the sound rule keeps c/k, s/circle and ch apart (R271: digraphs, case, qu)', () => {
    expect(initialSoundOf('cat')).toBe('k');
    expect(initialSoundOf('kite')).toBe('k');
    expect(initialSoundOf('circle')).toBe('s');
    expect(initialSoundOf('sun')).toBe('s');
    expect(initialSoundOf('chair')).toBe('ch');
    expect(initialSoundOf('cheese')).toBe('ch');
    expect(soundOfLetter('c')).toBe('k');
    expect(soundOfLetter('k')).toBe('k');
    expect(soundOfLetter('s')).toBe('s');
    // R271: every digraph is its own sound, never its first letter's.
    expect(initialSoundOf('sharpener')).toBe('sh');
    expect(initialSoundOf('shower')).toBe('sh');
    expect(initialSoundOf('three')).toBe('th');
    expect(initialSoundOf('phone')).toBe('f');
    expect(initialSoundOf('whale')).toBe('w');
    expect(initialSoundOf('knight')).toBe('n');
    expect(initialSoundOf('write')).toBe('r');
    expect(initialSoundOf('quack')).toBe('kw');
    expect(initialSoundOf('queen')).toBe('kw');
    expect(initialSoundOf('eye')).toBe('ai');
    expect(initialSoundOf('xylophone')).toBe('z');
    expect(soundOfLetter('q')).toBe('kw');
    // Case is normalised: 'TV' sounds like 't', never a separate 'T'.
    expect(initialSoundOf('TV')).toBe('t');
    expect(soundOfLetter('T')).toBe('t');
    // Answers: digraph starts and long vowels are out, 'qu' stays for 'q'.
    expect(isAnswerWord('whale', 'w')).toBe(false);
    expect(isAnswerWord('write', 'w')).toBe(false);
    expect(isAnswerWord('write', 'r')).toBe(false);
    expect(isAnswerWord('sharpener', 's')).toBe(false);
    expect(isAnswerWord('arm', 'a')).toBe(false);
    expect(isAnswerWord('aunt', 'a')).toBe(false);
    expect(isAnswerWord('artist', 'a')).toBe(false);
    expect(isAnswerWord('unicorn', 'u')).toBe(false);
    expect(isAnswerWord('eye', 'e')).toBe(false);
    // R272: a vowel target only takes short-vowel words — eat/ear/eight,
    // ice/island, owl/ocean are never answers ('ice' was kept in R271 as the
    // phonics key word; R272 overrules it).
    expect(isAnswerWord('eat', 'e')).toBe(false);
    expect(isAnswerWord('ear', 'e')).toBe(false);
    expect(isAnswerWord('eight', 'e')).toBe(false);
    expect(isAnswerWord('ice', 'i')).toBe(false);
    expect(isAnswerWord('island', 'i')).toBe(false);
    expect(isAnswerWord('owl', 'o')).toBe(false);
    expect(isAnswerWord('ocean', 'o')).toBe(false);
    expect(isAnswerWord('egg', 'e')).toBe(true);
    expect(isAnswerWord('elephant', 'e')).toBe(true);
    expect(isAnswerWord('insect', 'i')).toBe(true);
    expect(isAnswerWord('igloo', 'i')).toBe(true);
    expect(isAnswerWord('octopus', 'o')).toBe(true);
    expect(isAnswerWord('orange', 'o')).toBe(true);
    expect(isAnswerWord('xylophone', 'x')).toBe(false);
    expect(isAnswerWord('xylophone', 'z')).toBe(false);
    expect(isAnswerWord('TV', 't')).toBe(false);
    expect(isAnswerWord('quack', 'q')).toBe(true);
    expect(isAnswerWord('queen', 'q')).toBe(true);
    expect(isAnswerWord('cat', 'c')).toBe(true);
    // Distractors: no word starting with the target letter (chair/circle for
    // 'c'), no 'qu' word for 'c'/'k', no 'write' for 'r'.
    expect(isDistractorWord('chair', 'c', 'k')).toBe(false);
    expect(isDistractorWord('circle', 'c', 'k')).toBe(false);
    expect(isDistractorWord('kite', 'c', 'k')).toBe(false);
    expect(isDistractorWord('queen', 'c', 'k')).toBe(false);
    expect(isDistractorWord('quilt', 'k', 'k')).toBe(false);
    expect(isDistractorWord('write', 'r', 'r')).toBe(false);
    expect(isDistractorWord('tiger', 't', 't')).toBe(false);
    expect(isDistractorWord('TV', 't', 't')).toBe(false);
    expect(isDistractorWord('dog', 'c', 'k')).toBe(true);
  });

  it('same-initial-sound: CEC letter stages — 6 pictures, 1–3 answers sharing the letter, distractors a different sound', () => {
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      const letter = unit.title.toLowerCase();
      for (let seed = 0; seed < 10; seed++) {
        const item = generateItem(
          'en-initial-sound-match',
          'same-initial-sound',
          1,
          unit,
          gen(seed),
        );
        expect(item.kind).toBe('same-initial-sound');
        if (item.kind !== 'same-initial-sound') continue;
        // R271: the X unit never drills 'x' — it drills 'u'/'v' from its own words.
        if (stage === 43) {
          expect(['u', 'v']).toContain(item.sound);
        } else {
          expect(item.sound).toBe(letter);
        }
        // Tier 1 shows the letter; the hear-only form is tier 2–3.
        expect(item.hearOnly).toBeUndefined();
        expect(item.choices).toHaveLength(6);
        // No picture twice: the Look bank reuses pictures (a phrase shares
        // its head word's picture), so the generator picks fresh pictures.
        expect(new Set(item.choices.map((c) => c.picture)).size).toBe(6);
        expect(item.answers.length).toBeGreaterThanOrEqual(1);
        expect(item.answers.length).toBeLessThanOrEqual(3);
        expect(new Set(item.choices.map((c) => c.word)).size).toBe(6);
        // R271: at most one human picture in the grid.
        const humans = item.choices.filter((c) => isHumanWord(c.word));
        expect(humans.length).toBeLessThanOrEqual(1);
        const targetSound = soundOfLetter(item.sound);
        for (const word of item.answers) {
          expect(word[0]).toBe(item.sound);
          expect(initialSoundOf(word)).toBe(targetSound);
          expect(item.choices.map((c) => c.word)).toContain(word);
        }
        for (const choice of item.choices) {
          expect(choice.word).not.toContain(' ');
          expect(choice.picture).toBeTruthy();
          if (item.answers.includes(choice.word)) continue;
          expect(initialSoundOf(choice.word)).not.toBe(targetSound);
        }
      }
    }
  });

  it('same-initial-sound: Look review stages — 6 pictures, 1–3 answers, distractors a different sound', () => {
    for (const stage of LOOK_REVIEW_STAGES) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 20; seed++) {
        const item = generateItem(
          'en-look-initial-sound-match',
          'same-initial-sound',
          1,
          unit,
          gen(seed),
        );
        expect(item.kind).toBe('same-initial-sound');
        if (item.kind !== 'same-initial-sound') continue;
        expect(item.hearOnly).toBeUndefined();
        expect(item.choices).toHaveLength(6);
        // No picture twice: the Look bank reuses pictures (a phrase shares
        // its head word's picture), so the generator picks fresh pictures.
        expect(new Set(item.choices.map((c) => c.picture)).size).toBe(6);
        expect(item.answers.length).toBeGreaterThanOrEqual(1);
        expect(item.answers.length).toBeLessThanOrEqual(3);
        expect(new Set(item.choices.map((c) => c.word)).size).toBe(6);
        // R271: at most one human picture in the grid.
        const humans = item.choices.filter((c) => isHumanWord(c.word));
        expect(humans.length).toBeLessThanOrEqual(1);
        const targetSound = soundOfLetter(item.sound);
        for (const word of item.answers) {
          expect(word[0]).toBe(item.sound);
          expect(initialSoundOf(word)).toBe(targetSound);
          expect(item.choices.map((c) => c.word)).toContain(word);
        }
        for (const choice of item.choices) {
          expect(choice.word).not.toContain(' ');
          expect(choice.picture).toBeTruthy();
          if (item.answers.includes(choice.word)) continue;
          expect(initialSoundOf(choice.word)).not.toBe(targetSound);
        }
      }
    }
  });

  it('same-initial-sound: phonics key words match their letter sound; i is insect (R304)', () => {
    expect(keyWordForLetter('i')).toBe('insect');
    expect(keyWordForLetter('x')).toBe('x-ray');
    // Every key word starts with its letter's sound (R304.1); the five
    // vowels use short-vowel words, so each is also an answer word (R272).
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
      const keyWord = keyWordForLetter(letter);
      expect(keyWord, letter).toBeDefined();
      if (keyWord === undefined) continue;
      expect(keyWord[0]).toBe(letter);
      expect(initialSoundOf(keyWord)).toBe(soundOfLetter(letter));
      if (['a', 'e', 'i', 'o', 'u'].includes(letter)) {
        expect(isAnswerWord(keyWord, letter), letter).toBe(true);
      }
    }
  });

  it('same-initial-sound: every phonics key word has a clip in both audio maps (R304: never Web Speech)', () => {
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
      const keyWord = keyWordForLetter(letter);
      expect(keyWord, letter).toBeDefined();
      if (keyWord === undefined) continue;
      expect(englishClipUrl(keyWord), `CEC clip for ${keyWord}`).not.toBeNull();
      expect(englishClipUrlLook(keyWord), `Look clip for ${keyWord}`).not.toBeNull();
    }
  });

  it('same-initial-sound: hearOnly on at tier 2–3, off at tier 1; never for x (R304)', () => {
    // A tier 2–3 item is hearOnly unless the key word is the unit's only
    // answer word (then it falls back to the shown form — see the X-unit
    // test below and the Look review cases like 'y' with only 'yo-yo').
    const expectHearOnlyOrFallback = (item: EnglishItem) => {
      if (item.kind !== 'same-initial-sound') return;
      if (item.hearOnly === true) return;
      expect(item.answers).toHaveLength(1);
      expect(item.answers[0]).toBe(keyWordForLetter(item.sound));
    };
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 5; seed++) {
        const shown = generateItem(
          'en-initial-sound-match',
          'same-initial-sound',
          1,
          unit,
          gen(seed),
        );
        expect(shown.kind).toBe('same-initial-sound');
        if (shown.kind !== 'same-initial-sound') continue;
        expect(shown.hearOnly).toBeUndefined();
        for (const tier of [2, 3] as const) {
          const item = generateItem(
            'en-initial-sound-match',
            'same-initial-sound',
            tier,
            unit,
            gen(seed),
          );
          expect(item.kind).toBe('same-initial-sound');
          if (item.kind !== 'same-initial-sound') continue;
          expectHearOnlyOrFallback(item);
          expect(item.sound).not.toBe('x');
        }
      }
    }
    for (const stage of LOOK_REVIEW_STAGES) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 5; seed++) {
        for (const tier of [2, 3] as const) {
          const item = generateItem(
            'en-look-initial-sound-match',
            'same-initial-sound',
            tier,
            unit,
            gen(seed),
          );
          expect(item.kind).toBe('same-initial-sound');
          if (item.kind !== 'same-initial-sound') continue;
          expectHearOnlyOrFallback(item);
          expect(item.sound).not.toBe('x');
        }
      }
    }
  });

  it('same-initial-sound: a letter without a clip never makes a hearOnly item (R304)', () => {
    // The generator takes the clip check as an injectable so the
    // missing-clip branch is testable without touching the audio maps.
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      const item = initialSoundItem('en-initial-sound-match', 2, unit, gen(0), {
        hasClip: (word) => word !== 'cat',
      });
      expect(item.kind).toBe('same-initial-sound');
      if (item.kind !== 'same-initial-sound') continue;
      if (item.sound === 'c') {
        expect(item.hearOnly).toBeUndefined();
      } else if (item.answers.length === 1 && item.answers[0] === keyWordForLetter(item.sound)) {
        // The key word is the unit's only answer word (X unit 'u') — the
        // legitimate fallback, not a missing clip.
        expect(item.hearOnly).toBeUndefined();
      } else {
        expect(item.hearOnly).toBe(true);
      }
    }
  });

  it('same-initial-sound: when the key word is the only answer word, the round falls back to the shown form (R304)', () => {
    // The X unit (stage 43) drills 'u' with just 'umbrella' — the key
    // word itself — so a 'u' round cannot be hearOnly: it must fall back
    // to the shown form (keeping the key word in the grid, as before)
    // instead of throwing or leaking the key word into a hearOnly grid.
    let uSeen = 0;
    let vSeen = 0;
    for (let seed = 0; seed < 30; seed++) {
      for (const tier of [2, 3] as const) {
        const item = generateItem(
          'en-initial-sound-match',
          'same-initial-sound',
          tier,
          unitForStage(43),
          gen(seed),
        );
        expect(item.kind).toBe('same-initial-sound');
        if (item.kind !== 'same-initial-sound') continue;
        if (item.sound === 'u') {
          uSeen++;
          expect(item.hearOnly).toBeUndefined();
          expect(item.choices.map((c) => c.word)).toContain('umbrella');
        } else {
          vSeen++;
          expect(item.sound).toBe('v');
          expect(item.hearOnly).toBe(true);
        }
      }
    }
    expect(uSeen).toBeGreaterThan(0);
    expect(vSeen).toBeGreaterThan(0);
  });

  it('same-initial-sound: hearOnly grids never contain the phonics key word (R304 oracle)', () => {
    let hearOnlySeen = 0;
    const check = (item: EnglishItem) => {
      if (item.kind !== 'same-initial-sound' || item.hearOnly !== true) return;
      hearOnlySeen++;
      const keyWord = keyWordForLetter(item.sound);
      expect(keyWord, item.sound).toBeDefined();
      expect(item.choices.map((c) => c.word)).not.toContain(keyWord);
    };
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 10; seed++) {
        for (const tier of [2, 3] as const) {
          check(
            generateItem('en-initial-sound-match', 'same-initial-sound', tier, unit, gen(seed)),
          );
        }
      }
    }
    for (const stage of LOOK_REVIEW_STAGES) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 10; seed++) {
        for (const tier of [2, 3] as const) {
          check(
            generateItem(
              'en-look-initial-sound-match',
              'same-initial-sound',
              tier,
              unit,
              gen(seed),
            ),
          );
        }
      }
    }
    // The oracle is vacuous without a hearOnly item — fail loudly instead.
    expect(hearOnlySeen).toBeGreaterThan(0);
  });

  it('same-initial-sound: no long-vowel answer, at most one human per grid (R272)', {
    timeout: 30_000,
  }, () => {
    // The person list comes from the data (R272) — pin the words the
    // hand list missed, plus the ones it had, so a regression fails here.
    // R273 adds 'worker' (👷 is a single-code-point person, not a ZWJ role).
    for (const word of [
      'mother',
      'father',
      'queen',
      'king',
      'astronaut',
      'pirate',
      'nurse',
      'pilot',
      'princess',
      'doctor',
      'farmer',
      'vet',
      'driver',
      'worker',
      'firefighter',
      'student',
      'friend',
      'family',
      'witch',
      'superhero',
      'teacher',
      'cook',
      'singer',
      'ninja',
      'fairy',
      'artist',
    ]) {
      expect(isHumanWord(word), word).toBe(true);
    }
    for (const word of ['cat', 'dog', 'apple', 'car', 'school', 'park', 'sun', 'hat']) {
      expect(isHumanWord(word), word).toBe(false);
    }
    // A long (non-short) vowel never answers, whatever the seed or tier.
    const longVowel = new Set([
      'arm',
      'aunt',
      'artist',
      'unicorn',
      'eye',
      'xylophone',
      'eat',
      'ear',
      'eight',
      'ice',
      'island',
      'owl',
      'ocean',
    ]);
    for (const stage of LETTER_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 50; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-initial-sound-match',
            'same-initial-sound',
            tier,
            unit,
            gen(seed),
          );
          expect(item.kind).toBe('same-initial-sound');
          if (item.kind !== 'same-initial-sound') continue;
          for (const word of item.answers) {
            expect(longVowel.has(word.toLowerCase()), `stage ${stage} ${word}`).toBe(false);
          }
          const humans = item.choices.filter((c) => isHumanWord(c.word));
          expect(humans.length, `stage ${stage} seed ${seed}`).toBeLessThanOrEqual(1);
        }
      }
    }
    for (const stage of LOOK_REVIEW_STAGES) {
      const unit = lookUnitForStage(stage);
      for (let seed = 0; seed < 50; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-look-initial-sound-match',
            'same-initial-sound',
            tier,
            unit,
            gen(seed),
          );
          expect(item.kind).toBe('same-initial-sound');
          if (item.kind !== 'same-initial-sound') continue;
          for (const word of item.answers) {
            expect(longVowel.has(word.toLowerCase()), `look ${stage} ${word}`).toBe(false);
          }
          const humans = item.choices.filter((c) => isHumanWord(c.word));
          expect(humans.length, `look ${stage} seed ${seed}`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('same-initial-sound: a "c" target never draws a "k"/"qu" distractor, an "s" target never draws "circle", an "r" target never draws "write"', () => {
    for (let seed = 0; seed < 100; seed++) {
      const cItem = generateItem(
        'en-initial-sound-match',
        'same-initial-sound',
        1,
        unitForStage(12),
        gen(seed),
      );
      if (cItem.kind !== 'same-initial-sound') continue;
      for (const choice of cItem.choices) {
        if (cItem.answers.includes(choice.word)) continue;
        expect(initialSoundOf(choice.word)).not.toBe('k');
        // R271: no 'qu' word and no word starting with 'c' distracts for 'c'.
        expect(initialSoundOf(choice.word)).not.toBe('kw');
        expect(choice.word[0]).not.toBe('c');
      }
      const sItem = generateItem(
        'en-initial-sound-match',
        'same-initial-sound',
        1,
        unitForStage(36),
        gen(seed),
      );
      if (sItem.kind !== 'same-initial-sound') continue;
      for (const choice of sItem.choices) {
        if (sItem.answers.includes(choice.word)) continue;
        expect(initialSoundOf(choice.word)).not.toBe('s');
        expect(choice.word).not.toBe('circle');
      }
      expect(sItem.answers).not.toContain('circle');
    }
    // R271: an 'r' target never draws 'write' (its sound is /r/).
    for (let seed = 0; seed < 50; seed++) {
      const rItem = generateItem(
        'en-initial-sound-match',
        'same-initial-sound',
        1,
        unitForStage(35),
        gen(seed),
      );
      if (rItem.kind !== 'same-initial-sound') continue;
      expect(rItem.choices.map((c) => c.word)).not.toContain('write');
    }
  });
});

// The 9 CEC review stages (stage 8 + one vocab review per block + the two
// A–Z alphabet-order reviews), in stage order.
const CEC_REVIEW_STAGES = [8, 15, 21, 27, 33, 39, 45, 48, 49] as const;

describe('CEC review sentences (R277)', () => {
  // These three kinds show no picture, so R277's image condition ("It is
  // two o'clock" with a clock showing the right time, if an image exists)
  // does not apply here; the bank's own factual checks live in
  // cec-1b-content.test.ts (distinct blanks, o-clock number words).
  it('the review-stage list matches the units marked kind review', () => {
    expect(CEC_REVIEW_STAGES).toEqual(
      ENGLISH_UNITS.filter((u) => u.kind === 'review').map((u) => u.stage),
    );
  });

  it('listen-choose-sentence draws a review sentence at every CEC review stage', () => {
    const reviewBank = Object.values(CEC_REVIEW_SENTENCES)
      .flat()
      .map((s) => s.join(' '));
    for (const stage of CEC_REVIEW_STAGES) {
      const unit = unitForStage(stage);
      const pool = [...unit.skillIds, ...newKindStageSkills('cec', stage)];
      expect(pool, `stage ${stage}`).toContain('en-listen-sentence');
      for (let seed = 0; seed < 5; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-listen-sentence',
            'listen-choose-sentence',
            tier,
            unit,
            gen(seed * 10 + tier),
          );
          expect(item.kind).toBe('listen-choose-sentence');
          if (item.kind !== 'listen-choose-sentence') continue;
          const sentence = item.sentence.replace(/[.?]$/, '');
          expect(reviewBank, `stage ${stage} seed ${seed}`).toContain(sentence);
          expect(item.choices).toContain(item.sentence);
          for (const choice of item.choices) {
            if (choice === item.sentence) continue;
            expect(diffWords(choice, item.sentence)).toBe(1);
          }
        }
      }
    }
  });

  it('R283: review listen choices punctuate per sentence — "How many" ends with "?", "I am" ends with "."', () => {
    for (const stage of CEC_REVIEW_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 5; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-listen-sentence',
            'listen-choose-sentence',
            tier,
            unit,
            gen(seed * 10 + tier),
          );
          expect(item.kind).toBe('listen-choose-sentence');
          if (item.kind !== 'listen-choose-sentence') continue;
          // o-clock never draws in listen (no distractor), so every choice
          // is how-many or i-am; the question mark must hold for the
          // correct answer and for every distractor alike.
          for (const choice of item.choices) {
            if (choice.startsWith('How many')) {
              expect(choice, `stage ${stage} seed ${seed}`).toMatch(/\?$/);
            } else {
              expect(choice.startsWith('I am'), `unexpected review listen choice: ${choice}`).toBe(
                true,
              );
              expect(choice, `stage ${stage} seed ${seed}`).toMatch(/\.$/);
            }
          }
        }
      }
    }
  });

  it('fill-pattern draws how-many / i-am review sentences at every CEC review stage', () => {
    const fillBank = [...CEC_REVIEW_SENTENCES['how-many'], ...CEC_REVIEW_SENTENCES['i-am']].map(
      (s) => s.join(' '),
    );
    for (const stage of CEC_REVIEW_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 5; seed++) {
        for (const tier of [1, 2, 3] as const) {
          const item = generateItem(
            'en-pattern-this-is',
            'fill-pattern',
            tier,
            unit,
            gen(seed * 10 + tier),
          );
          expect(item.kind).toBe('fill-pattern');
          if (item.kind !== 'fill-pattern') continue;
          expect(fillBank, `stage ${stage} seed ${seed}`).toContain(item.sentence.join(' '));
          expect(item.blankIndex).toBe(item.sentence.length - 1);
          expect(item.options).toContain(item.sentence[item.blankIndex] as string);
        }
      }
    }
  });

  it('order-words draws the o-clock review sentences at every CEC review stage', () => {
    const clockBank = CEC_REVIEW_SENTENCES['o-clock'].map((s) => s.join(' '));
    for (const stage of CEC_REVIEW_STAGES) {
      const unit = unitForStage(stage);
      for (let seed = 0; seed < 5; seed++) {
        const item = generateItem('en-pattern-this-is', 'order-words', 1, unit, gen(seed));
        expect(item.kind).toBe('order-words');
        if (item.kind !== 'order-words') continue;
        expect(clockBank, `stage ${stage} seed ${seed}`).toContain(item.words.join(' '));
        expect(item.words).toHaveLength(4);
      }
    }
  });
});

describe('listen punctuation (R283/R284)', () => {
  // Table test, no random sampling: every sentence in every bank the listen
  // generator can draw from, punctuated by the real function and checked
  // against the bank it came from. A question opener the function does not
  // know fails here first (R284: 'Does' and "Where's").
  it('every bank sentence ends with the right mark', () => {
    const check = (text: string, expected: '?' | '.', where: string) => {
      expect(punctuateSentence(text), where).toBe(`${text}${expected}`);
    };
    for (const words of Object.values(CEC_LETTER_SENTENCES)) {
      check(words.join(' '), '.', `CEC letter: ${words.join(' ')}`);
    }
    for (const words of CEC_REVIEW_SENTENCES['how-many']) {
      check(words.join(' '), '?', `CEC review how-many: ${words.join(' ')}`);
    }
    for (const words of CEC_REVIEW_SENTENCES['o-clock']) {
      check(words.join(' '), '.', `CEC review o-clock: ${words.join(' ')}`);
    }
    for (const words of CEC_REVIEW_SENTENCES['i-am']) {
      check(words.join(' '), '.', `CEC review i-am: ${words.join(' ')}`);
    }
    for (const sentences of Object.values(LOOK_PATTERN_SENTENCES)) {
      for (const sentence of sentences) {
        check(sentence.words.join(' '), '.', `Look pattern: ${sentence.words.join(' ')}`);
      }
    }
    for (const sentences of Object.values(LOOK_PATTERN_QUESTION_SENTENCES)) {
      for (const sentence of sentences) {
        check(sentence.words.join(' '), '?', `Look question: ${sentence.words.join(' ')}`);
      }
    }
  });
});
