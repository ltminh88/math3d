// Which sound a word begins with is asked by ear, and spelling misleads there: "one" begins like
// "web", "onion" like "umbrella". Such a word is no right answer for its letter, and beside the
// letter it does sound like it is no wrong one either: the child who hears it would be right.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { ENGLISH_BOOKS } from '../../english-books';
import { generateItem } from '../item-generators';
import { isAnswerWord, isDistractorWord, soundOfLetter } from './initial-sound-rules';

/** A word, the letter it is written with and the letter whose sound it begins with. */
const BY_EAR = [
  ['one', 'o', 'w'],
  ['onion', 'o', 'u'],
  ['oven', 'o', 'u'],
  ['cinema', 'c', 's'],
  ['circle', 'c', 's'],
  ['eleven', 'e', 'i'],
  ['eraser', 'e', 'i'],
  ['ear', 'e', 'i'],
  ['eat', 'e', 'i'],
  ['unicorn', 'u', 'y'],
  ['unicycle', 'u', 'y'],
  ['uniform', 'u', 'y'],
  ['arm', 'a', 'o'],
  ['artist', 'a', 'o'],
  ['x-ray', 'x', 'e'],
] as const;

describe('words that do not begin with the sound of their letter', () => {
  it.each(BY_EAR)('%s is no answer for %s and no wrong one beside %s', (word, written, heard) => {
    expect(isAnswerWord(word, written)).toBe(false);
    expect(isDistractorWord(word, heard, soundOfLetter(heard))).toBe(false);
    expect(isDistractorWord(word, 'm', 'm')).toBe(true);
  });

  it('leaves the words that do begin with it', () => {
    const right = ['octopus', 'orange', 'egg', 'elephant', 'insect', 'umbrella', 'cat', 'yo-yo'];
    for (const word of right) expect(isAnswerWord(word, word[0] as string), word).toBe(true);
  });

  it('never come up in a stage where they would teach the wrong sound', () => {
    const heardAs = new Map(BY_EAR.map(([word, , heard]) => [word as string, heard as string]));
    let rounds = 0;
    for (const [bookId, skill] of [
      ['cec', 'en-initial-sound-match'],
      ['look', 'en-look-initial-sound-match'],
    ] as const) {
      const book = ENGLISH_BOOKS[bookId];
      for (let stage = 1; stage <= book.stageNames.length; stage++) {
        for (let seed = 1; seed <= 12; seed++) {
          const unit = book.unitForStage(stage);
          let item: ReturnType<typeof generateItem>;
          try {
            item = generateItem(skill, 'same-initial-sound', 1, unit, mulberry32(seed));
          } catch {
            continue; // Not every stage has words enough for this question.
          }
          if (item.kind !== 'same-initial-sound') throw new Error(item.kind);
          rounds++;
          for (const { word } of item.choices) {
            const heard = heardAs.get(word);
            if (heard === undefined) continue;
            const where = `${bookId} stage ${stage}, "${word}" beside ${item.sound}`;
            expect(item.answers.includes(word), where).toBe(false);
            expect(soundOfLetter(heard), where).not.toBe(soundOfLetter(item.sound));
          }
        }
      }
    }
    expect(rounds).toBeGreaterThan(500);
  });
});
