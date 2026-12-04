import { describe, expect, it } from 'vitest';
import { cardTags, grammaticalOrders } from './sentence-builder-grammar';

const orders = (sentence: string): string[] =>
  grammaticalOrders(sentence.split('|')).map((cards) => cards.join(' '));

describe('sentence-builder grammar', () => {
  it('tags function words, verbs and LOOK bank nouns; an unknown word has no tag', () => {
    expect(cardTags('I')).toEqual(['SUBJ']);
    expect(cardTags('my')).toEqual(['DET']);
    expect(cardTags('can')).toEqual(['AUX']);
    expect(cardTags('have')).toEqual(['VERB']);
    expect(cardTags('kite')).toEqual(['NOUN']);
    expect(cardTags('teddy bear')).toEqual(['NOUN']);
    expect(cardTags('swim')).toEqual(expect.arrayContaining(['VERB', 'NOUN']));
    expect(cardTags('zebra')).toBeNull();
  });

  it('a subject–verb–object sentence with "I" has one order only', () => {
    expect(orders('I|have|a|pen')).toEqual(['I have a pen']);
    expect(orders('We|play|the|drum')).toEqual(['We play the drum']);
    expect(orders('I|have|new|boots')).toEqual(['I have new boots']);
  });

  it('finds the question order of "can" and "is" sentences', () => {
    expect(orders('I|can|swim')).toEqual(['I can swim', 'can I swim']);
    expect(orders('My|kite|is|big').sort()).toEqual(['My kite is big', 'is My kite big'].sort());
  });

  it('finds a place phrase moved to the front', () => {
    expect(orders('I|play|in|the|park')).toContain('in the park I play');
  });

  it('finds two noun phrases that can swap', () => {
    expect(orders('My|dog|likes|the|cat')).toContain('the cat likes My dog');
  });

  it('never lets "I" or "we" stand as an object', () => {
    expect(orders('I|like|my|teacher')).toEqual(['I like my teacher']);
  });

  it('no order of an unknown word is grammatical', () => {
    expect(orders('I|have|a|zebra')).toEqual([]);
  });
});
