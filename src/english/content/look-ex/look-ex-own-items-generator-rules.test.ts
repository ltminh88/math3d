import { describe, expect, it } from 'vitest';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { expectGeneratorRules } from './look-ex-own-items-generator-rules';
import { expectOwnItemSentenceRules } from './look-ex-own-items-test-helpers';

const builder = (stage: number, sentence: string, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
  sentence,
  word,
});

describe('extra-book own-written generator rules', () => {
  it.each([
    {
      stage: 21,
      skillId: 'en-look-phonics-initial',
      kind: 'letter-pick',
      word: 'tongue',
    },
    { stage: 21, skillId: 'en-lwb-spell', kind: 'order-words', word: 'hand' },
    {
      stage: 36,
      skillId: 'en-lwb-word-search',
      kind: 'word-search',
      words: ['cow', 'pig', 'duck', 'horse', 'sheep'],
    },
    {
      stage: 34,
      skillId: 'en-look-u8-words',
      kind: 'match-pairs',
      words: ['cow', 'pig', 'duck'],
    },
  ] as const)('a $kind entry is a generator-drawn word form, not own-written', (entry) => {
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/generator-drawn word form/);
  });

  it('a sentence board sentence may not name another board word in the plural', () => {
    const entry: LookExOwnEntry = {
      stage: 34,
      skillId: 'en-lwb-sentence-match',
      kind: 'match-pairs',
      words: ['cow', 'pig', 'duck'],
      sentences: ['I see a cow.', 'Two cows and a pig.', 'I see a duck.'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/does not name cow/);
  });

  it('a true/false sentence may not name a thing outside the object list', () => {
    const entry: LookExOwnEntry = {
      stage: 34,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'This is a zoo.',
      answer: false,
      pictureWords: ['cow'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/"zoo"/);
  });

  it('a true/false sentence checks its first word without a can claim', () => {
    const entry: LookExOwnEntry = {
      stage: 30,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'Parks are here.',
      answer: false,
      pictureWords: ['school'],
    };
    expect(() => expectGeneratorRules(entry)).toThrow(/names only true\/false objects/);
  });

  it('a true true/false sentence names a pictured object', () => {
    const entry: LookExOwnEntry = {
      stage: 30,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'I see a clock.',
      answer: true,
      pictureWords: ['door'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/names a pictured object/);
  });

  it('a false true/false sentence does not name a look-alike of the picture', () => {
    const entry: LookExOwnEntry = {
      stage: 34,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'I see a bird.',
      answer: false,
      pictureWords: ['duck'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/look-alike/);
  });

  it('a true/false sentence may point at pictured town places in the plural', () => {
    const entry: LookExOwnEntry = {
      stage: 30,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'These are schools.',
      answer: true,
      pictureWords: ['school', 'school'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).not.toThrow();
  });

  it('a false true/false sentence does not name a museum over a bank picture', () => {
    const entry: LookExOwnEntry = {
      stage: 31,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'These are museums.',
      answer: false,
      pictureWords: ['bank', 'bank'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/look-alike/);
  });

  it('a false true/false sentence does not name a bank over a museum picture', () => {
    const entry: LookExOwnEntry = {
      stage: 31,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'These are banks.',
      answer: false,
      pictureWords: ['museum', 'museum'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/look-alike/);
  });

  it('a sentence board holds no look-alike picture pair', () => {
    const entry: LookExOwnEntry = {
      stage: 33,
      skillId: 'en-lwb-sentence-match',
      kind: 'match-pairs',
      words: ['shop', 'market', 'bank'],
      sentences: ['I see a shop.', 'I see a market.', 'I see a bank.'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/look-alike/);
  });

  it('a builder sentence does not repeat a generator bank sentence', () => {
    const entry: LookExOwnEntry = {
      stage: 21,
      skillId: 'en-lwb-sentence-builder',
      kind: 'sentence-builder',
      sentence: 'We wash our hands.',
      word: 'hand',
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/generator bank/);
  });

  it('two builder sentences do not differ only in pronoun or article', () => {
    const entries: LookExOwnEntry[] = [
      {
        stage: 21,
        skillId: 'en-lwb-sentence-builder',
        kind: 'sentence-builder',
        sentence: 'I see two ears.',
        word: 'ear',
      },
      {
        stage: 23,
        skillId: 'en-lwb-sentence-builder',
        kind: 'sentence-builder',
        sentence: 'We see two ears.',
        word: 'ear',
      },
    ];
    expect(() => expectOwnItemSentenceRules(entries)).toThrow(/alike/);
  });

  it('a builder sentence does not repeat a bank sentence in number or plural', () => {
    const entry = builder(21, 'We wash two hands.', 'hand');
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/generator bank/);
  });

  it('two new builder sentences do not differ only in number or plural', () => {
    const entries = [builder(21, 'I like my ear.', 'ear'), builder(23, 'We like two ears.', 'ear')];
    expect(() => expectOwnItemSentenceRules(entries)).toThrow(/alike/);
  });

  it('a new builder sentence is not alike a written sentence of another stage', () => {
    const entry = builder(23, 'I wash my ear.', 'ear');
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/alike/);
  });

  it('one stage holds no two builder sentences with the same verb and picture', () => {
    const entries: LookExOwnEntry[] = [
      {
        stage: 21,
        skillId: 'en-lwb-sentence-builder',
        kind: 'sentence-builder',
        sentence: 'I see two hands.',
        word: 'hand',
      },
      {
        stage: 21,
        skillId: 'en-lwb-sentence-builder',
        kind: 'sentence-builder',
        sentence: 'I see a big hand.',
        word: 'hand',
      },
    ];
    expect(() => expectOwnItemSentenceRules(entries)).toThrow(/same verb and picture/);
  });

  it('a false true/false sentence does not name the pictured object', () => {
    const entry: LookExOwnEntry = {
      stage: 30,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'I see a chair.',
      answer: false,
      pictureWords: ['chair'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/name the pictured/);
  });

  it('a can sentence about an animal outside the ability table is checked', () => {
    const entry: LookExOwnEntry = {
      stage: 34,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'The cat can fly.',
      answer: true,
      pictureWords: ['cat'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(
      /names an animal in the ability table/,
    );
  });

  it('a can sentence keeps the animal ability table', () => {
    const entry: LookExOwnEntry = {
      stage: 34,
      skillId: 'en-lwb-true-false',
      kind: 'true-false',
      sentence: 'The pig can fly.',
      answer: true,
      pictureWords: ['pig'],
    };
    expect(() => expectOwnItemSentenceRules([entry])).toThrow(/ability/);
  });
});
