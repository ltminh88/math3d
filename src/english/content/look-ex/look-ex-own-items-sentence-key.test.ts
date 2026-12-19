import { describe, expect, it } from 'vitest';
import { plainSentenceKey, twinSentenceKey } from './look-ex-own-items-sentence-key';

describe('plain sentence key', () => {
  it('lower-cases and drops punctuation', () => {
    expect(plainSentenceKey('I kick the ball.')).toBe('i kick the ball');
    expect(plainSentenceKey('What color is my bag?')).toBe('what color is my bag');
    expect(plainSentenceKey("It's a pen!")).toBe("it's a pen");
  });
});

describe('twin sentence key', () => {
  it('drops possessives and articles', () => {
    expect(twinSentenceKey('I hug my doll.')).toBe(twinSentenceKey('I hug the doll.'));
    expect(twinSentenceKey('This is your book.')).toBe(twinSentenceKey('This is a book.'));
    expect(twinSentenceKey('Our house is big.')).toBe(twinSentenceKey('The house is big.'));
  });

  it('folds we/are to i/is', () => {
    expect(twinSentenceKey('We ride our bikes.')).toBe(twinSentenceKey('I ride my bike.'));
    expect(twinSentenceKey('These are books.')).toBe('these is book');
  });

  it('drops counting words and digits', () => {
    expect(twinSentenceKey('I have eight robots.')).toBe(twinSentenceKey('I have a robot.'));
    expect(twinSentenceKey('I see 3 cats.')).toBe(twinSentenceKey('I see two cats.'));
    expect(twinSentenceKey('There are twenty pupils.')).toBe('there is pupil');
  });

  it('folds regular and irregular plurals to the singular', () => {
    expect(twinSentenceKey('I like apples.')).toBe('i like apple');
    expect(twinSentenceKey('The babies sleep.')).toBe('baby sleep');
    expect(twinSentenceKey('I watch boxes.')).toBe('i watch box');
    expect(twinSentenceKey('The children play.')).toBe('child play');
    expect(twinSentenceKey('I see two feet.')).toBe('i see foot');
    expect(twinSentenceKey('The sheep eat.')).toBe('sheep eat');
  });

  it('keeps words that only look plural', () => {
    expect(twinSentenceKey('This is my bus.')).toBe('this is bus');
    expect(twinSentenceKey('Yes, it is.')).toBe('yes it is');
  });

  it('ignores case and punctuation', () => {
    expect(twinSentenceKey('MY EYES ARE BROWN!')).toBe(twinSentenceKey('My eye is brown.'));
  });
});
