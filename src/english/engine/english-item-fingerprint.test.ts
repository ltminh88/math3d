import { describe, expect, it } from 'vitest';
import type { EnglishItem, EnglishItemKind } from '../english-types';
import { englishItemFingerprint, englishItemSignature } from './english-item-fingerprint';

const base = { skillId: 'en-words-a-d', source: 'own' } as const;
const cat = { word: 'cat', picture: '🐱' };
const dog = { word: 'dog', picture: '🐶' };
const bee = { word: 'bee', picture: '🐝' };

const oneOfEach: Record<EnglishItemKind, EnglishItem> = {
  'listen-pick-picture': { ...base, kind: 'listen-pick-picture', word: 'cat', choices: [cat, dog] },
  'match-pairs': { ...base, kind: 'match-pairs', pairs: [cat, dog, bee] },
  'order-words': { ...base, kind: 'order-words', words: ['It', 'is', 'a', 'cat'] },
  'fill-pattern': {
    ...base,
    kind: 'fill-pattern',
    sentence: ['It', 'is', 'a', 'cat'],
    blankIndex: 3,
    options: ['cat', 'dog'],
  },
  'letter-pick': { ...base, kind: 'letter-pick', prompt: 'cat', choices: ['c', 'd'], answer: 'c' },
  'trace-letter': { ...base, kind: 'trace-letter', letter: 'a', case: 'lower' },
  'listen-choose-sentence': {
    ...base,
    kind: 'listen-choose-sentence',
    sentence: 'I like cats.',
    choices: ['I like cats.', 'I like dogs.'],
  },
  'read-and-answer': {
    ...base,
    kind: 'read-and-answer',
    text: ['I have a cat.', 'It is black.'],
    question: 'What color is the cat?',
    choices: ['black', 'white'],
    answer: 'black',
  },
  'same-initial-sound': {
    ...base,
    kind: 'same-initial-sound',
    sound: 'b',
    choices: [cat, dog, bee],
    answers: ['bee'],
  },
  'true-false': {
    ...base,
    kind: 'true-false',
    pictures: ['🐱'],
    sentence: 'It is a cat.',
    answer: true,
  },
  'number-pictures': {
    ...base,
    kind: 'number-pictures',
    lines: ['I get up.', 'I eat.', 'I go.'],
    pictures: ['a', 'b', 'c'],
    order: [0, 1, 2],
  },
  'word-search': {
    ...base,
    kind: 'word-search',
    rows: ['cat', 'xxx', 'dog'],
    words: [
      { ...cat, row: 0, col: 0, across: true },
      { ...dog, row: 2, col: 0, across: true },
    ],
    showWords: true,
  },
  'sentence-builder': {
    ...base,
    kind: 'sentence-builder',
    cards: ['I', 'see', 'a', 'cat'],
    picture: '🐱',
    showPicture: true,
  },
  'place-sticker': {
    ...base,
    kind: 'place-sticker',
    instruction: 'Put the cat on the chair.',
    stickers: [cat, dog, bee],
    places: [
      { phrase: 'on the chair', anchor: 'chair', picture: '🪑' },
      { phrase: 'under the table', anchor: 'table', picture: '🪵' },
      { phrase: 'in the bag', anchor: 'bag', picture: '🎒' },
    ],
    answerSticker: 0,
    answerPlace: 0,
  },
  'color-by-text': {
    ...base,
    kind: 'color-by-text',
    sentence: 'The cat is orange.',
    colors: [
      { word: 'orange', picture: '🟠' },
      { word: 'blue', picture: '🔵' },
      { word: 'green', picture: '🟢' },
    ],
    objects: [cat, dog, bee],
    answerColor: 0,
    answerObject: 0,
  },
  'case-pair': {
    ...base,
    kind: 'case-pair',
    prompt: 'Which letter goes with A?',
    letter: 'a',
    keyWord: 'apple',
    choices: ['a', 'b', 'e', 'g'],
    answer: 0,
  },
  'value-check': {
    skillId: 'en-lwb-value-check',
    source: 'pack',
    kind: 'value-check',
    key: 'look-wb.value.1',
    unit: 1,
    sentence: 'Zib wug tib placeholder.',
    gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
    clipId: 'look-wb-value-u1',
    clip: 'data:audio/mpeg;base64,AAAA',
  },
};

type Patch = Record<string, unknown>;
const fp = englishItemFingerprint;
const fpWith = (kind: EnglishItemKind, patch: Patch): number =>
  fp({ ...oneOfEach[kind], ...patch } as EnglishItem);

describe('englishItemFingerprint', () => {
  it.each(Object.entries(oneOfEach))('%s: signature names its kind', (kind, item) => {
    expect(englishItemSignature(item).startsWith(`${kind}|`)).toBe(true);
  });

  it('gives every kind its own fingerprint, as an unsigned 32-bit number', () => {
    const fps = Object.values(oneOfEach).map(fp);
    expect(new Set(fps).size).toBe(fps.length);
    for (const f of fps) {
      expect(Number.isInteger(f)).toBe(true);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(2 ** 32);
    }
  });

  const dogFirst = [
    { ...dog, row: 2, col: 0, across: true },
    { ...cat, row: 0, col: 0, across: true },
  ];
  it.each<[EnglishItemKind, Patch]>([
    ['listen-pick-picture', { choices: [dog, cat] }],
    ['match-pairs', { pairs: [bee, cat, dog] }],
    ['fill-pattern', { options: ['dog', 'cat', 'bee'] }],
    ['letter-pick', { choices: ['d', 'c', 'k'] }],
    ['same-initial-sound', { choices: [bee, dog] }],
    ['number-pictures', { pictures: ['c', 'a', 'b'], order: [1, 2, 0] }],
    ['word-search', { words: dogFirst }],
    ['order-words', { skillId: 'en-alphabet-order', source: 'pack' }],
    [
      'place-sticker',
      {
        stickers: [dog, cat, bee],
        places: [
          { phrase: 'in the bag', anchor: 'bag', picture: '🎒' },
          { phrase: 'on the chair', anchor: 'chair', picture: '🪑' },
          { phrase: 'under the table', anchor: 'table', picture: '🪵' },
        ],
        answerSticker: 1,
        answerPlace: 1,
      },
    ],
    [
      'color-by-text',
      {
        colors: [
          { word: 'blue', picture: '🔵' },
          { word: 'orange', picture: '🟠' },
          { word: 'green', picture: '🟢' },
        ],
        objects: [dog, cat, bee],
        answerColor: 1,
        answerObject: 1,
      },
    ],
    ['case-pair', { choices: ['g', 'e', 'b', 'a'], answer: 3 }],
  ])('%s: ignores choices, their order, the skill and the source', (kind, patch) => {
    expect(fpWith(kind, patch)).toBe(fp(oneOfEach[kind]));
  });

  it('keeps the kind in the fingerprint when the prompt and answer are equal', () => {
    const word = fpWith('listen-pick-picture', { word: 'cat' });
    const sentence = fpWith('listen-choose-sentence', { sentence: 'cat' });
    expect(word).not.toBe(sentence);
  });

  it('true-false: the same scene in another picture order is the same question', () => {
    const scene = fpWith('true-false', { pictures: ['🐱', '🐶', '🐟'] });
    expect(fpWith('true-false', { pictures: ['🐟', '🐱', '🐶'] })).toBe(scene);
    expect(fpWith('true-false', { pictures: ['🐱', '🐶'] })).not.toBe(scene);
  });

  it('tells kinds apart even when the visible sentence is the same', () => {
    expect(fp(oneOfEach['fill-pattern'])).not.toBe(fp(oneOfEach['order-words']));
    const listen = fpWith('listen-choose-sentence', { sentence: 'It is a cat.' });
    expect(listen).not.toBe(fp(oneOfEach['true-false']));
  });

  it.each<[EnglishItemKind, Patch]>([
    ['listen-pick-picture', { word: 'dog' }],
    ['match-pairs', { pairs: [cat, dog] }],
    ['order-words', { words: ['It', 'is', 'a', 'dog'] }],
    ['order-words', { question: 'What is this?' }],
    ['order-words', { picture: '🐈' }],
    ['fill-pattern', { blankIndex: 2 }],
    ['fill-pattern', { question: 'What is this?' }],
    ['fill-pattern', { picture: '🐱' }],
    ['letter-pick', { answer: 'k' }],
    ['letter-pick', { prompt: 'kite' }],
    ['trace-letter', { case: 'upper' }],
    ['trace-letter', { letter: 'b' }],
    ['listen-choose-sentence', { sentence: 'I like dogs.' }],
    ['read-and-answer', { question: 'Is it black?', answer: 'yes' }],
    ['read-and-answer', { text: ['I have a dog.', 'It is black.'] }],
    ['same-initial-sound', { answers: ['bee', 'bed'] }],
    ['same-initial-sound', { sound: 'c', answers: ['cat'] }],
    ['true-false', { answer: false }],
    ['true-false', { pictures: ['🐶'] }],
    ['true-false', { sentence: 'It is a dog.' }],
    ['number-pictures', { lines: ['I eat.', 'I get up.', 'I go.'] }],
    ['word-search', { words: [{ ...bee, row: 0, col: 0, across: true }] }],
    ['sentence-builder', { cards: ['I', 'see', 'a', 'dog'] }],
    ['place-sticker', { instruction: 'Put the dog on the chair.', answerSticker: 1 }],
    ['color-by-text', { sentence: 'The dog is orange.', answerObject: 1 }],
    ['case-pair', { letter: 'b' }],
  ])('%s changes with the visible prompt or right answer: %o', (kind, patch) => {
    expect(fpWith(kind, patch)).not.toBe(fp(oneOfEach[kind]));
  });
});
