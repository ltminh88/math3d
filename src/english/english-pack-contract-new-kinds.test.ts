// Pack validator for the four expansion kinds (Phase 0): shape cases for
// trace-letter, listen-choose-sentence, read-and-answer and
// same-initial-sound, plus the per-book stage bound. Split from
// english-pack-contract.test.ts to keep both files under 200 lines.
import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

describe('isEnglishPack for the four expansion kinds', () => {
  it('accepts a well-formed item of each new kind, rejects a malformed one', () => {
    const trace = {
      kind: 'trace-letter',
      skillId: 'en-trace-lower',
      source: 'own',
      letter: 'a',
      case: 'lower',
    };
    expect(isEnglishPack({ version: 1, items: [trace] })).toBe(true);
    expect(isEnglishPack({ version: 1, items: [{ ...trace, letter: 'ab' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...trace, letter: 'A' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...trace, case: 'upper' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...trace, letter: 'B', case: 'upper' }] })).toBe(
      true,
    );

    const listen = {
      kind: 'listen-choose-sentence',
      skillId: 'en-listen-sentence',
      source: 'own',
      sentence: 'I like cats.',
      choices: ['I like cats.', 'I like dogs.'],
    };
    expect(isEnglishPack({ version: 1, items: [listen] })).toBe(true);
    expect(isEnglishPack({ version: 1, items: [{ ...listen, choices: ['I like dogs.'] }] })).toBe(
      false,
    );
    expect(
      isEnglishPack({
        version: 1,
        items: [{ ...listen, choices: ['a', 'b', 'c', 'd'] }],
      }),
    ).toBe(false);

    const read = {
      kind: 'read-and-answer',
      skillId: 'en-look-read-answer',
      source: 'own',
      text: ['Tom has a red ball.'],
      question: 'What color is the ball?',
      choices: ['red', 'blue'],
      answer: 'red',
    };
    expect(isEnglishPack({ version: 1, book: 'look', items: [read] })).toBe(true);
    expect(isEnglishPack({ version: 1, book: 'look', items: [{ ...read, answer: 'green' }] })).toBe(
      false,
    );
    expect(isEnglishPack({ version: 1, book: 'look', items: [{ ...read, text: [] }] })).toBe(false);

    const initial = {
      kind: 'same-initial-sound',
      skillId: 'en-initial-sound-match',
      source: 'own',
      sound: 'c',
      choices: [
        { word: 'cat', picture: '🐱' },
        { word: 'cake', picture: '🍰' },
        { word: 'dog', picture: '🐶' },
        { word: 'bird', picture: '🐦' },
        { word: 'car', picture: '🚗' },
        { word: 'fish', picture: '🐟' },
      ],
      answers: ['cat', 'cake', 'car'],
    };
    expect(isEnglishPack({ version: 1, items: [initial] })).toBe(true);
    expect(
      isEnglishPack({ version: 1, items: [{ ...initial, choices: initial.choices.slice(0, 5) }] }),
    ).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...initial, answers: ['cat', 'cow'] }] })).toBe(
      false,
    );
    expect(isEnglishPack({ version: 1, items: [{ ...initial, answers: [] }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...initial, answers: ['cat', 'cat'] }] })).toBe(
      false,
    );
  });

  it('bounds the stage by the pack book (CEC 49 stages, Look 52)', () => {
    expect(isEnglishPack({ version: 1, stage: 49, items: [] })).toBe(true);
    expect(isEnglishPack({ version: 1, book: 'look', stage: 52, items: [] })).toBe(true);
    expect(isEnglishPack({ version: 1, stage: 50, items: [] })).toBe(false);
    expect(isEnglishPack({ version: 1, book: 'look', stage: 53, items: [] })).toBe(false);
  });
});
