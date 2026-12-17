import { describe, expect, it } from 'vitest';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { expectOwnItemSentenceRules } from './look-ex-own-items-test-helpers';

describe('extra-book own-written generator rules', () => {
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
