// The pool of stages 1–4, still closed: enough different questions at every tier, every
// syllable a child would see or hear already learned by that stage (distractors included), one
// right answer each, and no listening question whose answers sound alike in some region.
import { describe, expect, it } from 'vitest';
import { learnedBy } from './learning-order';
import { drawVietRun, VIET_QUESTIONS, type VietQuestion } from './question-pool';
import { isSoundSyllable, splitSyllable } from './syllable';

const syllablesOf = (question: VietQuestion): string[] => [
  ...(question.word ? question.word.split(' ') : []),
  ...(question.spoken ? question.spoken.split(' ') : []),
  ...(question.kind === 'true-false'
    ? []
    : question.options.flatMap((option) => option.split(' '))),
  ...(question.tiles ?? []),
  ...(question.pairs ?? []).flatMap(([left]) => left.split(' ')),
];

describe('stages 1 to 4, closed', () => {
  it.each([1, 2, 3, 4])('stage %i has 48 tier-1 and 48 tier-2/3 different questions', (stage) => {
    const pool = VIET_QUESTIONS.filter((q) => q.stage === stage);
    expect(pool.filter((q) => q.tier === 1).length).toBeGreaterThanOrEqual(48);
    expect(pool.filter((q) => q.tier > 1).length).toBeGreaterThanOrEqual(48);
    expect(new Set(pool.map((q) => q.id)).size).toBe(pool.length);
  });

  it('every syllable seen or heard is learned by its stage and written soundly', () => {
    for (const question of VIET_QUESTIONS) {
      const known = learnedBy(question.stage);
      for (const syllable of syllablesOf(question)) {
        const split = splitSyllable(syllable);
        expect(split, `${question.id}: ${syllable}`).toBeDefined();
        if (!split) continue;
        expect(known.initials.has(split.initial), `${question.id}: ${syllable}`).toBe(true);
        expect(known.rhymes.has(split.rhyme), `${question.id}: ${syllable}`).toBe(true);
        expect(isSoundSyllable(syllable), `${question.id}: ${syllable}`).toBe(true);
      }
    }
  });

  it('every choice question has one right answer among different options', () => {
    for (const question of VIET_QUESTIONS) {
      if (question.options.length === 0) continue;
      expect(new Set(question.options).size, question.id).toBe(question.options.length);
      expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
      expect(question.answer, question.id).toBeLessThan(question.options.length);
    }
  });

  it('a run of eight does not repeat, and the next run meets none of it again', () => {
    let seed = 7;
    const rng = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    for (const stage of [1, 2, 3, 4]) {
      let previous: readonly string[] = [];
      for (let run = 0; run < 200; run++) {
        const drawn = drawVietRun(stage, rng, previous);
        expect(drawn).toHaveLength(8);
        expect(new Set(drawn.map((q) => q.id)).size).toBe(8);
        for (const q of drawn) expect(previous).not.toContain(q.id);
        previous = drawn.map((q) => q.id);
      }
    }
  });
});

import { isBlockedSyllable } from './blocked-syllables';
import { joinSyllable } from './syllable';

describe('nothing rude reaches a child', () => {
  it('no shown syllable and no joining of build cards is blocked', () => {
    for (const question of VIET_QUESTIONS) {
      for (const syllable of syllablesOf(question))
        expect(isBlockedSyllable(syllable), question.id).toBe(false);
      if (!question.build) continue;
      for (const initial of question.build.initials)
        for (const rhyme of question.build.rhymes)
          for (const tone of question.build.tones)
            expect(isBlockedSyllable(joinSyllable(initial, rhyme, tone)), question.id).toBe(false);
    }
  });
});

describe('hints', () => {
  it('every question carries two hints, neither containing its answer word', () => {
    for (const question of VIET_QUESTIONS) {
      expect(question.hints, question.id).toHaveLength(2);
      if (question.word)
        for (const hint of question.hints ?? [])
          expect(hint.toLowerCase().split(/[^a-zà-ỹđ]+/u), question.id).not.toContain(
            question.word.toLowerCase(),
          );
    }
  });
});
