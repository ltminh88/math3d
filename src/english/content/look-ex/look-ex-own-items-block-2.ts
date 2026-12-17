// Own-written extra-book items for stages 21–38, written from the words those stages have
// taught; each block owns its file. Entries fill a script slot by its effective skill
// and kind, so a slot with an own fallback takes entries of the fallback's kind. The body
// stages below write only with taught words and everyday glue, and no line copies a book
// sentence: situations, objects and questions are the writer's own.
import type { LookExOwnEntry } from './look-ex-own-item-types';

const letter = (stage: number, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-look-phonics-initial',
  kind: 'letter-pick',
  word,
});
const spell = (stage: number, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-spell',
  kind: 'order-words',
  word,
});
const match = (stage: number, words: readonly [string, string, string]): LookExOwnEntry => ({
  stage,
  skillId: 'en-look-u5-words',
  kind: 'match-pairs',
  words,
});
const builder = (stage: number, sentence: string, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
  sentence,
  word,
});

export const LOOK_EX_OWN_ITEMS_BLOCK_2: readonly LookExOwnEntry[] = [
  // Stage 21 (body words, first half).
  letter(21, 'tongue'),
  letter(21, 'skeleton'),
  spell(21, 'hand'),
  spell(21, 'foot'),
  spell(21, 'nose'),
  spell(21, 'eye'),
  spell(21, 'leg'),
  match(21, ['hand', 'foot', 'eye']),
  builder(21, 'We wash our faces.', 'face'),
  builder(21, 'I have two eyes.', 'eye'),
  builder(21, 'We see our faces.', 'face'),
  builder(21, 'I see a small nose.', 'nose'),
  builder(21, 'We wash our hands.', 'hand'),
  // Stage 22 (body words, reading). Each question asks only what its text states.
  {
    stage: 22,
    skillId: 'en-look-read-answer',
    kind: 'read-and-answer',
    text: ['I have two eyes.', 'I have one nose.'],
    question: 'How many eyes do I have?',
    choices: ['two', 'one', 'ten'],
    answer: 'two',
  },
  {
    stage: 22,
    skillId: 'en-look-read-answer',
    kind: 'read-and-answer',
    text: ['My hair is brown.', 'My eyes are blue.'],
    question: 'What color is my hair?',
    choices: ['brown', 'blue', 'black'],
    answer: 'brown',
  },
  {
    stage: 22,
    skillId: 'en-look-read-answer',
    kind: 'read-and-answer',
    text: ['My eyes are brown.', 'My hair is black.'],
    question: 'What color are my eyes?',
    choices: ['brown', 'black', 'blue'],
    answer: 'brown',
  },
  {
    stage: 22,
    skillId: 'en-look-read-answer',
    kind: 'read-and-answer',
    text: ['I have one mouth.', 'I have two ears.'],
    question: 'How many ears do I have?',
    choices: ['two', 'one', 'ten'],
    answer: 'two',
  },
  {
    stage: 22,
    skillId: 'en-look-read-answer',
    kind: 'read-and-answer',
    text: ['My hair is long.', 'My eyes are blue.'],
    question: 'What color are my eyes?',
    choices: ['blue', 'brown', 'black'],
    answer: 'blue',
  },
  // Stage 23 (body words, second half).
  letter(23, 'mouth'),
  letter(23, 'ear'),
  letter(23, 'arm'),
  spell(23, 'mouth'),
  spell(23, 'tooth'),
  match(23, ['nose', 'ear', 'mouth']),
  builder(23, 'I see my hand.', 'hand'),
  builder(23, 'We have small noses.', 'nose'),
  builder(23, 'We have two arms.', 'arm'),
  builder(23, 'I see my face.', 'face'),
  builder(23, 'I see two arms.', 'arm'),
  // Stage 24 (body review, coloring).
  letter(24, 'tooth'),
  letter(24, 'leg'),
  letter(24, 'nose'),
  {
    stage: 24,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'ear',
    objectDistractors: ['nose', 'mouth'],
    color: 'pink',
    colorDistractors: ['red', 'purple'],
  },
  {
    stage: 24,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'eye',
    objectDistractors: ['nose', 'mouth'],
    color: 'brown',
    colorDistractors: ['blue', 'green'],
  },
  {
    stage: 24,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'hair',
    objectDistractors: ['ear', 'tooth'],
    color: 'black',
    colorDistractors: ['brown', 'yellow'],
  },
  {
    stage: 24,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'mouth',
    objectDistractors: ['nose', 'ear'],
    color: 'red',
    colorDistractors: ['pink', 'purple'],
  },
];
