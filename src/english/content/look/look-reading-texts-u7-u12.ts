// LOOK reading texts for units 7–12 (the rules every text follows are in look-reading-texts.ts).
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
    unit: 8,
    lines: ['This is a cow.', 'The cow can run.', 'I like the cow.'],
    questions: [
      { prompt: 'What can the cow do?', choices: ['run', 'sing', 'fly'], answer: 'run' },
      { prompt: 'What do I like?', choices: ['cow', 'pig', 'duck'], answer: 'cow' },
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
    unit: 10,
    lines: ['Milk is white.', 'I like bread and milk.'],
    questions: [
      { prompt: 'What is white?', choices: ['milk', 'apples', 'juice'], answer: 'milk' },
      { prompt: 'What do I like?', choices: ['bread', 'fish', 'eggs'], answer: 'bread' },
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
];
