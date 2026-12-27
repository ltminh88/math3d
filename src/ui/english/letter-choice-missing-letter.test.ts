// "c_t": which vowel is missing? The question was put as "what is the first letter of this word?",
// over an empty picture frame, and the speaker said "see tee": nothing on the page told which word
// was meant. The word is shown by its picture and said in full now, and the letter goes in.
import { describe, expect, it, vi } from 'vitest';
import {
  LOOK_PHONICS_SHORT_VOWELS,
  LOOK_SHORT_VOWELS,
} from '../../english/content/look/look-phonics';
import { lookUnitForStage } from '../../english/content/look/look-units';
import { generateItem } from '../../english/engine/item-generators';
import type { LetterPickItem } from '../../english/english-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { type FakeElement, fakeDocument } from '../../levels/shared/level-controller-test-harness';
import { clipLookupFor } from './english-clip-urls';
import { tei } from './english-strings';
import { glossesFor, speakTextFor } from './english-widget-mount';
import { mountLetterChoice } from './letter-choice';

const STAGES = Object.keys(LOOK_SHORT_VOWELS).map(Number);

function missingVowel(stage: number, seed: number): LetterPickItem {
  const item = generateItem(
    'en-look-phonics-short-vowels',
    'letter-pick',
    1,
    lookUnitForStage(stage),
    mulberry32(seed),
  );
  if (item.kind !== 'letter-pick') throw new Error('expected letter-pick');
  return item;
}

const asked = STAGES.flatMap((stage) =>
  Array.from({ length: 200 }, (_, seed) => missingVowel(stage, seed)),
);

describe('a word with a missing vowel', () => {
  it('carries the whole word and its picture, and the answer fills the gap', () => {
    const seen = new Set<string>();
    for (const item of asked) {
      const word = LOOK_PHONICS_SHORT_VOWELS.find((w) => w.word === item.word);
      expect(item.prompt.replace('_', item.answer)).toBe(item.word);
      expect(item.picture).toBe(word?.picture);
      seen.add(item.word ?? '');
    }
    expect(seen.size).toBe(LOOK_PHONICS_SHORT_VOWELS.length);
  });

  it('is said in full, by a recording', () => {
    const clip = clipLookupFor('look');
    for (const item of asked) {
      expect(speakTextFor(item)).toBe(item.word);
      expect(clip(speakTextFor(item))).not.toBeNull();
    }
  });

  it('is explained once it is done, with the meaning its picture shows', () => {
    for (const item of asked) {
      const word = LOOK_PHONICS_SHORT_VOWELS.find((w) => w.word === item.word);
      expect(glossesFor(item)).toEqual([{ word: item.word, vi: word?.gloss }]);
    }
    // The book's own word list has the other bat, the one for a ball.
    const bat = asked.find((item) => item.word === 'bat') as LetterPickItem;
    expect(bat.picture).toBe('🦇');
    expect(glossesFor(bat)).toEqual([{ word: 'bat', vi: 'con dơi' }]);
  });
});

/** The texts of an element and all it holds, in reading order. */
const texts = (el: FakeElement): string[] =>
  [el.textContent, ...el.children.flatMap(texts)].filter((text) => text !== '');

function mount(item: LetterPickItem) {
  const onSolved = vi.fn();
  const widget = mountLetterChoice(
    item,
    {
      onAttempt: (attempt) => ({
        correct: attempt.kind === 'letter-pick' && item.choices[attempt.index] === item.answer,
        reveal: false,
      }),
      onSolved,
    },
    { glosses: [], doc: fakeDocument as unknown as Document },
  );
  const root = widget.element as unknown as FakeElement;
  const find = (el: FakeElement, name: string): FakeElement | undefined =>
    el.className.split(' ').includes(name)
      ? el
      : el.children.map((child) => find(child, name)).find(Boolean);
  const all = (el: FakeElement, tag: string): FakeElement[] => [
    ...(el.tagName === tag ? [el] : []),
    ...el.children.flatMap((child) => all(child, tag)),
  ];
  return {
    widget,
    cue: find(root, 'english-cue')?.textContent,
    prompt: () => texts(find(root, 'english-prompt') as FakeElement),
    press: (letter: string) =>
      all(root, 'button')
        .find((button) => button.textContent === letter)
        ?.click(),
  };
}

describe('the board of a word with a missing vowel', () => {
  const cat = asked.find((item) => item.word === 'cat') as LetterPickItem;

  it('asks for the missing letter, beside the picture of the word', () => {
    const board = mount(cat);
    expect(board.cue).toBe(tei('cueMissingLetter'));
    expect(board.prompt()).toEqual(['🐱', 'c_t']);
  });

  it('writes the letter into the word once it is found, and when it is told', () => {
    const found = mount(cat);
    found.press(cat.choices.find((letter) => letter !== 'a') as string);
    expect(found.prompt()).toEqual(['🐱', 'c_t']);
    found.press('a');
    expect(found.prompt()).toEqual(['🐱', 'cat']);
    const told = mount(cat);
    told.widget.revealAnswer();
    expect(told.prompt()).toEqual(['🐱', 'cat']);
  });

  it('leaves the question for a first letter as it was', () => {
    const board = mount({
      ...cat,
      prompt: 'cat',
      word: undefined,
      answer: 'c',
      choices: ['c', 'd'],
    });
    expect(board.cue).toBe(tei('cueFirstLetter'));
    expect(board.prompt()).toEqual(['🐱']);
  });
});
