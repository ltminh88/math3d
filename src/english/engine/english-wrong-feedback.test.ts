import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { tei } from '../../ui/english/english-strings';
import { SEED_UNIT_1 } from '../content/seed-unit-1';
import type { EnglishItem } from '../english-types';
import { englishWrongFeedback } from './english-wrong-feedback';
import { generateItem } from './item-generators';

describe('englishWrongFeedback', () => {
  it('returns one key per kind', () => {
    const keys = SEED_UNIT_1.items.map((item) => englishWrongFeedback(item));
    expect(keys).toEqual(['wrongLetter', 'wrongListen', 'wrongPairs', 'wrongOrder', 'wrongFill']);
  });

  it('never contains the answer in either language', () => {
    for (let seed = 0; seed < 20; seed++) {
      for (const skillId of SEED_UNIT_1.skillIds) {
        for (const kind of [
          'letter-pick',
          'listen-pick-picture',
          'match-pairs',
          'order-words',
          'fill-pattern',
        ] as const) {
          let item: EnglishItem | undefined;
          try {
            item = generateItem(skillId, kind, 1, SEED_UNIT_1, mulberry32(seed));
          } catch {
            continue;
          }
          if (!item) continue;
          const text = tei(englishWrongFeedback(item));
          // This loop only generates the five old kinds; the four expansion
          // kinds have their own test below (they have no generator yet).
          if (
            item.kind !== 'letter-pick' &&
            item.kind !== 'listen-pick-picture' &&
            item.kind !== 'fill-pattern' &&
            item.kind !== 'order-words' &&
            item.kind !== 'match-pairs'
          )
            throw new Error(`wrong-feedback test: unexpected kind ${item.kind}`);
          const answers =
            item.kind === 'letter-pick'
              ? [item.answer]
              : item.kind === 'listen-pick-picture'
                ? [item.word]
                : item.kind === 'fill-pattern'
                  ? [item.sentence[item.blankIndex] as string]
                  : item.kind === 'order-words'
                    ? [...item.words]
                    : item.pairs.map((p) => p.word);
          for (const answer of answers) {
            if (answer.length === 1) {
              // A single letter hides inside Vietnamese words ("khác" holds an
              // "a"), so check it never stands alone as a word instead.
              const stripped = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
              expect(stripped).not.toMatch(new RegExp(`\\b${answer}\\b`));
            } else {
              expect(text).not.toContain(answer);
            }
          }
        }
      }
    }
  });
});

describe('englishWrongFeedback for the four expansion kinds', () => {
  const items: EnglishItem[] = [
    {
      kind: 'trace-letter',
      skillId: 'en-trace-lower',
      source: 'own',
      letter: 'a',
      case: 'lower',
    },
    {
      kind: 'listen-choose-sentence',
      skillId: 'en-listen-sentence',
      source: 'own',
      sentence: 'I like cats.',
      choices: ['I like cats.', 'I like dogs.'],
    },
    {
      kind: 'read-and-answer',
      skillId: 'en-look-read-answer',
      source: 'own',
      text: ['Tom has a red ball.'],
      question: 'What color is the ball?',
      choices: ['red', 'blue'],
      answer: 'red',
    },
    {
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
    },
  ];

  it('returns one key per kind', () => {
    expect(items.map((item) => englishWrongFeedback(item))).toEqual([
      'wrongTrace',
      'wrongListenSentence',
      'wrongRead',
      'wrongInitialSound',
    ]);
  });

  it('never contains the answer in either language', () => {
    for (const item of items) {
      const text = tei(englishWrongFeedback(item));
      if (
        item.kind !== 'trace-letter' &&
        item.kind !== 'listen-choose-sentence' &&
        item.kind !== 'read-and-answer' &&
        item.kind !== 'same-initial-sound'
      )
        throw new Error(`wrong-feedback test: unexpected kind ${item.kind}`);
      const answers =
        item.kind === 'trace-letter'
          ? [item.letter]
          : item.kind === 'listen-choose-sentence'
            ? [item.sentence]
            : item.kind === 'read-and-answer'
              ? [item.answer]
              : item.answers;
      for (const answer of answers) {
        if (answer.length === 1) {
          const stripped = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
          expect(stripped).not.toMatch(new RegExp(`\\b${answer}\\b`));
        } else {
          expect(text).not.toContain(answer);
        }
      }
    }
  });
});
