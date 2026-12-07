// The gloss shown after an item follows the word's sense in that item: the
// bank glosses "cook" as the U3 job and "fish" as the U10 food, but the U12
// "Can you cook?" / "Can you fish?" sentences use them as verbs.
import { describe, expect, it } from 'vitest';
import type { EnglishItem } from '../../english/english-types';
import { glossesFor } from './english-widget-mount';

const glossOf = (item: EnglishItem, word: string): string | undefined =>
  glossesFor(item).find((g) => g.word === word)?.vi;

const orderWords = (skillId: EnglishItem['skillId'], words: string[]): EnglishItem => ({
  kind: 'order-words',
  skillId,
  source: 'own',
  words,
  question: 'Yes, I can.',
});

describe('glossesFor: verb sense of a noun bank word', () => {
  it('U12 "Can you cook?" glosses cook as the verb', () => {
    expect(
      glossOf(orderWords('en-look-u12-pattern-questions', ['Can', 'you', 'cook']), 'cook'),
    ).toBe('nấu ăn');
    const fill: EnglishItem = {
      kind: 'fill-pattern',
      skillId: 'en-look-u12-pattern-questions',
      source: 'own',
      sentence: ['Can', 'you', 'cook'],
      blankIndex: 2,
      options: ['cook', 'swim'],
      question: 'Yes, I can.',
    };
    expect(glossOf(fill, 'cook')).toBe('nấu ăn');
    const listen: EnglishItem = {
      kind: 'listen-choose-sentence',
      skillId: 'en-look-listen-sentence',
      source: 'own',
      sentence: 'Can you cook?',
      choices: ['Can you cook?', 'Can you swim?'],
    };
    expect(glossOf(listen, 'cook')).toBe('nấu ăn');
  });

  it('U12 "Can you fish?" glosses fish as the verb', () => {
    expect(
      glossOf(orderWords('en-look-u12-pattern-questions', ['Can', 'you', 'fish']), 'fish'),
    ).toBe('câu cá');
  });

  it('the noun sense stays where the word is a noun', () => {
    const job: EnglishItem = {
      kind: 'listen-pick-picture',
      skillId: 'en-look-u3-words',
      source: 'own',
      word: 'cook',
      choices: [{ word: 'cook', picture: '🧑‍🍳' }],
    };
    expect(glossOf(job, 'cook')).toBe('đầu bếp');
    expect(glossOf(orderWords('en-look-u3-pattern', ["She's", 'a', 'cook']), 'cook')).toBe(
      'đầu bếp',
    );
    expect(glossOf(orderWords('en-look-u10-pattern', ['I', "don't", 'like', 'fish']), 'fish')).toBe(
      'cá',
    );
    const story: EnglishItem = {
      kind: 'true-false',
      skillId: 'en-lwb-true-false',
      source: 'own',
      pictures: ['🐟'],
      sentence: 'We catch a big fish.',
      answer: true,
    };
    expect(glossOf(story, 'fish')).toBe('cá');
  });
});
