import { describe, expect, it } from 'vitest';
import type { EnglishItem, EnglishPack } from '../english-types';
import { resolvePackImages } from './resolve-pack-images';

const DOG = 'data:image/webp;base64,RE9H';
const bank = (word: string): string | null => (word === 'cat' ? '🐱' : null);

const listen: EnglishItem = {
  kind: 'listen-pick-picture',
  skillId: 'en-look-u1-words',
  source: 'pack',
  word: 'dog',
  choices: [
    { word: 'dog', picture: 'img:dog' },
    { word: 'cat', picture: 'img:missing' },
    { word: 'bird', picture: '🐦' },
  ],
};
const pairs: EnglishItem = {
  kind: 'match-pairs',
  skillId: 'en-look-u1-words',
  source: 'pack',
  pairs: [
    { word: 'dog', picture: 'img:dog' },
    { word: 'fox', picture: 'img:fox' },
  ],
};
const letter: EnglishItem = {
  kind: 'letter-pick',
  skillId: 'en-look-phonics-initial',
  source: 'pack',
  prompt: 'cat',
  choices: ['c', 'k'],
  answer: 'c',
  picture: 'img:none',
};

const pack = (items: EnglishItem[], images?: Record<string, string>): EnglishPack => ({
  version: 1,
  book: 'look-wb',
  items,
  ...(images ? { images } : {}),
});

describe('resolvePackImages', () => {
  it('replaces img:<id> with the pack image, else the bank picture, else the placeholder', () => {
    const [item] = resolvePackImages(pack([listen], { dog: DOG }), bank);
    expect(item).toEqual({
      ...listen,
      choices: [
        { word: 'dog', picture: DOG },
        { word: 'cat', picture: '🐱' },
        { word: 'bird', picture: '🐦' },
      ],
    });
  });

  it('resolves match pairs and the letter-pick picture', () => {
    const [p, l] = resolvePackImages(pack([pairs, letter], { dog: DOG }), bank);
    expect(p).toMatchObject({ pairs: [{ picture: DOG }, { picture: '🖼️' }] });
    expect(l).toMatchObject({ picture: '🐱' });
  });

  it('never uses an image that is not a data image, and never an inherited key', () => {
    const images = { dog: 'https://example.com/dog.png' };
    const [item] = resolvePackImages(
      pack([{ ...listen, choices: [{ word: 'cat', picture: 'img:toString' }] }], images),
      bank,
    );
    expect(item).toMatchObject({ choices: [{ picture: '🐱' }] });
    const [other] = resolvePackImages(pack([listen], images), bank);
    expect(other?.kind === 'listen-pick-picture' && other.choices[0]?.picture).toBe('🖼️');
  });

  it('resolves the sentence-builder picture, falling back to the bank, then the placeholder', () => {
    const builder: EnglishItem = {
      kind: 'sentence-builder',
      skillId: 'en-lwb-sentence-builder',
      source: 'pack',
      cards: ['Zibbet', 'pats', 'a', 'dog'],
      picture: 'img:dog',
      showPicture: true,
    };
    const [found, bankHit, none] = resolvePackImages(
      pack(
        [
          builder,
          { ...builder, cards: ['Zibbet', 'pats', 'a', 'cat'], picture: 'img:gone' },
          { ...builder, picture: 'img:gone' },
        ],
        { dog: DOG },
      ),
      (word) => (word === 'cat' ? '🐱' : null),
    );
    expect(found).toEqual({ ...builder, picture: DOG });
    expect(bankHit).toMatchObject({ picture: '🐱' });
    expect(none).toMatchObject({ picture: '🖼️' });
    const plain = { ...builder, picture: '🐶' };
    expect(resolvePackImages(pack([plain]), bank)[0]).toBe(plain);
  });

  it('leaves items without img: refs as they are', () => {
    const plain: EnglishItem = { ...listen, choices: [{ word: 'bird', picture: '🐦' }] };
    expect(resolvePackImages(pack([plain]), bank)[0]).toBe(plain);
  });
});

describe('resolvePackImages: true-false pictures', () => {
  it('swaps each img: picture for pack data, a missing one for the placeholder, keeps emoji', () => {
    const scene: EnglishItem = {
      kind: 'true-false',
      skillId: 'en-lwb-true-false',
      source: 'pack',
      pictures: ['img:dog', 'img:missing', '🐦'],
      sentence: "There's a dog.",
      answer: true,
    };
    const [out] = resolvePackImages(pack([scene], { dog: DOG }), bank);
    expect(out).toEqual({ ...scene, pictures: [DOG, '🖼️', '🐦'] });
  });
});

describe('resolvePackImages: number-pictures pictures', () => {
  it('swaps each img: picture for pack data, a missing one for the placeholder, keeps emoji', () => {
    const board: EnglishItem = {
      kind: 'number-pictures',
      skillId: 'en-lwb-picture-order',
      source: 'pack',
      lines: ['I see a dog.', 'I see a bird.', 'We go home.'],
      pictures: ['🐦', 'img:dog', 'img:missing'],
      order: [1, 0, 2],
    };
    const [out] = resolvePackImages(pack([board], { dog: DOG }), bank);
    expect(out).toEqual({ ...board, pictures: ['🐦', DOG, '🖼️'] });
  });
});

describe('resolvePackImages: word-search pictures', () => {
  it('swaps each word picture given as img: for pack data, else for the bank picture', () => {
    const grid: EnglishItem = {
      kind: 'word-search',
      skillId: 'en-lwb-word-search',
      source: 'pack',
      rows: ['dogxqz', 'qzxqzx', 'catqzx', 'zxqzxq', 'qzxqzx', 'xqzxqz'],
      words: [
        { word: 'dog', picture: 'img:dog', row: 0, col: 0, across: true },
        { word: 'cat', picture: 'img:missing', row: 2, col: 0, across: true },
      ],
      showWords: false,
    };
    const [out] = resolvePackImages(pack([grid], { dog: DOG }), bank);
    expect(out).toEqual({
      ...grid,
      words: [
        { ...grid.words[0], picture: DOG },
        { ...grid.words[1], picture: bank('cat') ?? '🖼️' },
      ],
    });
  });
});

describe('resolvePackImages: workbook spelling and picture fill', () => {
  it('swaps the spelling picture, falling back to the bank picture of the spelled word', () => {
    const spell: EnglishItem = {
      kind: 'order-words',
      skillId: 'en-lwb-spell',
      source: 'pack',
      words: ['c', 'a', 't'],
      picture: 'img:missing',
    };
    const [fallback, swapped] = resolvePackImages(
      pack([spell, { ...spell, picture: 'img:dog' }], { dog: DOG }),
      bank,
    );
    expect(fallback).toEqual({ ...spell, picture: '🐱' });
    expect(swapped).toEqual({ ...spell, picture: DOG });
  });

  it('swaps the prompt picture, an unknown one to the bank picture of the answer word', () => {
    const fill: EnglishItem = {
      kind: 'fill-pattern',
      skillId: 'en-look-u8-pattern',
      source: 'pack',
      sentence: ['I', 'see', 'a', 'cat'],
      blankIndex: 3,
      options: ['dog', 'cat', 'fox'],
      picture: 'img:dog',
    };
    const [swapped, fallback] = resolvePackImages(
      pack([fill, { ...fill, picture: 'img:none' }], { dog: DOG }),
      bank,
    );
    expect(swapped).toEqual({ ...fill, picture: DOG });
    expect(fallback).toEqual({ ...fill, picture: '🐱' });
  });
});

describe('resolvePackImages: place-sticker pictures', () => {
  it('swaps sticker and place img: pictures, falling back to each bank picture', () => {
    const item: EnglishItem = {
      kind: 'place-sticker',
      skillId: 'en-lwb-place-sticker',
      source: 'pack',
      instruction: 'Put the dog next to the cat.',
      stickers: [
        { word: 'dog', picture: 'img:dog' },
        { word: 'cat', picture: 'img:missing' },
        { word: 'bird', picture: '🐦' },
      ],
      places: [
        { phrase: 'next to the cat', anchor: 'cat', picture: 'img:missing' },
        { phrase: 'on the bag', anchor: 'bag', picture: '🎒' },
        { phrase: 'under the desk', anchor: 'desk', picture: 'img:dog' },
      ],
      answerSticker: 0,
      answerPlace: 0,
    };
    const [out] = resolvePackImages(pack([item], { dog: DOG }), bank);
    expect(out).toEqual({
      ...item,
      stickers: [
        { word: 'dog', picture: DOG },
        { word: 'cat', picture: '🐱' },
        { word: 'bird', picture: '🐦' },
      ],
      places: [
        { phrase: 'next to the cat', anchor: 'cat', picture: '🐱' },
        { phrase: 'on the bag', anchor: 'bag', picture: '🎒' },
        { phrase: 'under the desk', anchor: 'desk', picture: DOG },
      ],
    });
    const plain: EnglishItem = {
      ...item,
      stickers: [{ word: 'bird', picture: '🐦' }],
      places: [{ phrase: 'on the bag', anchor: 'bag', picture: '🎒' }],
    };
    expect(resolvePackImages(pack([plain]), bank)[0]).toBe(plain);
  });
});

describe('resolvePackImages: color-by-text pictures', () => {
  it('swaps color and object img: pictures, falling back to each bank picture', () => {
    const item: EnglishItem = {
      kind: 'color-by-text',
      skillId: 'en-lwb-color-by-text',
      source: 'pack',
      sentence: 'The dog is orange.',
      colors: [
        { word: 'orange', picture: 'img:dog' },
        { word: 'blue', picture: 'img:missing' },
        { word: 'green', picture: '🟢' },
      ],
      objects: [
        { word: 'dog', picture: 'img:dog' },
        { word: 'cat', picture: 'img:missing' },
        { word: 'bird', picture: '🐦' },
      ],
      answerColor: 0,
      answerObject: 0,
    };
    const [out] = resolvePackImages(pack([item], { dog: DOG }), bank);
    expect(out).toEqual({
      ...item,
      colors: [
        { word: 'orange', picture: DOG },
        { word: 'blue', picture: '🖼️' },
        { word: 'green', picture: '🟢' },
      ],
      objects: [
        { word: 'dog', picture: DOG },
        { word: 'cat', picture: '🐱' },
        { word: 'bird', picture: '🐦' },
      ],
    });
    const plain: EnglishItem = {
      ...item,
      colors: [{ word: 'green', picture: '🟢' }],
      objects: [{ word: 'bird', picture: '🐦' }],
    };
    expect(resolvePackImages(pack([plain]), bank)[0]).toBe(plain);
  });
});

  it('swaps scene img: pictures, falling back to each bank picture', () => {
    const item: EnglishItem = {
      source: 'pack',
      prompt: 'Who is kind?',
      value: 'kind',
      hint: 'Look for someone sharing.',
      options: [
        { word: 'dog', picture: 'img:dog' },
        { word: 'cat', picture: 'img:missing' },
        { word: 'bird', picture: '🐦' },
      ],
      answer: 0,
    };
    const [out] = resolvePackImages(pack([item], { dog: DOG }), bank);
    expect(out).toEqual({
      ...item,
      options: [
        { word: 'dog', picture: DOG },
        { word: 'cat', picture: '🐱' },
        { word: 'bird', picture: '🐦' },
      ],
    });
    const plain: EnglishItem = { ...item, options: [{ word: 'bird', picture: '🐦' }] };
    expect(resolvePackImages(pack([plain]), bank)[0]).toBe(plain);
  });
});

describe('resolvePackImages: case-pair items', () => {
  it('leaves a letter item untouched (it has no pictures)', () => {
    const item: EnglishItem = {
      kind: 'case-pair',
      skillId: 'en-lwb-case-pair',
      source: 'pack',
      prompt: 'Which letter goes with A?',
      letter: 'a',
      keyWord: 'apple',
      choices: ['b', 'a', 'e', 'g'],
      answer: 1,
    };
    expect(resolvePackImages(pack([item]), bank)[0]).toBe(item);
  });
});
