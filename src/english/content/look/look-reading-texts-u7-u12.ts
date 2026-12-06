// LOOK reading texts for units 7–12, two per unit (the rules every text follows are in
// look-reading-texts.ts). A unit's second text is another scene: other people, things or places.
import type { LookReadingText } from './look-reading-texts';

export const LOOK_READING_TEXTS_U7_U12: readonly LookReadingText[] = [
  {
    unit: 7,
    lines: ['There is a big park.', 'My school is near the park.', 'I like the park.'],
    questions: [
      { prompt: 'What is big?', choices: ['park', 'pen', 'cup'], answer: 'park' },
      {
        prompt: 'What is near the park?',
        choices: ['school', 'sun'],
        answer: 'school',
      },
    ],
  },
  {
    unit: 7,
    lines: ['My house is near the zoo.', 'The zoo has a big tiger.'],
    questions: [
      {
        prompt: 'What is near the zoo?',
        choices: ['house', 'hospital', 'bank'],
        answer: 'house',
      },
      { prompt: 'What is at the zoo?', choices: ['tiger', 'car', 'book'], answer: 'tiger' },
    ],
  },
  {
    unit: 8,
    lines: ['This is a cow.', 'The cow can run.', 'I like the cow.'],
    questions: [
      { prompt: 'What can the cow do?', choices: ['run', 'sing', 'fly'], answer: 'run' },
      { prompt: 'What do I like?', choices: ['cow', 'pig', 'duck'], answer: 'cow' },
    ],
  },
  {
    unit: 8,
    lines: ['The farmer has a horse.', 'It is brown.', 'The horse can jump.'],
    questions: [
      { prompt: 'What can the horse do?', choices: ['jump', 'fly', 'talk'], answer: 'jump' },
      {
        prompt: 'What color is the horse?',
        choices: ['brown', 'white', 'black'],
        answer: 'brown',
      },
    ],
  },
  {
    unit: 9,
    lines: ['This is my dress.', 'It is blue.', 'I like my dress.'],
    questions: [
      {
        prompt: 'What color is the dress?',
        choices: ['blue', 'red', 'pink'],
        answer: 'blue',
      },
      { prompt: 'What do I like?', choices: ['dress', 'shirt', 'hat'], answer: 'dress' },
    ],
  },
  {
    unit: 9,
    lines: ['Grandma has a pink scarf.', 'Her coat is purple.'],
    questions: [
      {
        prompt: 'Who has a pink scarf?',
        choices: ['grandma', 'mom', 'dad'],
        answer: 'grandma',
      },
      { prompt: 'What color is the coat?', choices: ['purple', 'black', 'red'], answer: 'purple' },
    ],
  },
  {
    unit: 10,
    lines: ['Milk is white.', 'I like bread and milk.'],
    questions: [
      { prompt: 'What is white?', choices: ['milk', 'apples', 'juice'], answer: 'milk' },
      { prompt: 'What do I like?', choices: ['bread', 'fish', 'eggs'], answer: 'bread' },
    ],
  },
  {
    unit: 10,
    lines: ['My lunch is on the tray.', 'I have rice and two eggs.', 'The apple is green.'],
    questions: [
      { prompt: 'How many eggs do I have?', choices: ['two', 'four', 'six'], answer: 'two' },
      {
        prompt: 'What color is the apple?',
        choices: ['green', 'red', 'yellow'],
        answer: 'green',
      },
    ],
  },
  {
    unit: 11,
    lines: ['This is the beach.', 'The sea is blue.', 'I like the sea.'],
    questions: [
      { prompt: 'What is blue?', choices: ['sea', 'sand', 'sun'], answer: 'sea' },
      { prompt: 'What do I like?', choices: ['sea', 'sand', 'crab'], answer: 'sea' },
    ],
  },
  {
    unit: 11,
    lines: ['We are at the beach.', 'The crab is on the sand.', 'My bucket is yellow.'],
    questions: [
      { prompt: 'What is on the sand?', choices: ['crab', 'boat', 'whale'], answer: 'crab' },
      {
        prompt: 'What color is the bucket?',
        choices: ['yellow', 'green', 'blue'],
        answer: 'yellow',
      },
    ],
  },
  {
    unit: 12,
    lines: ['I play soccer.', 'I like soccer.'],
    questions: [
      {
        prompt: 'What do I play?',
        choices: ['soccer', 'bike', 'book'],
        answer: 'soccer',
      },
      {
        prompt: 'What do I like?',
        choices: ['soccer', 'basketball', 'bike'],
        answer: 'soccer',
      },
    ],
  },
  {
    unit: 12,
    lines: ['Dad has a big kite.', 'We fly it in the park.'],
    questions: [
      { prompt: 'Who has a big kite?', choices: ['dad', 'mom', 'grandpa'], answer: 'dad' },
      { prompt: 'What is big?', choices: ['kite', 'ball', 'bike'], answer: 'kite' },
    ],
  },
];
