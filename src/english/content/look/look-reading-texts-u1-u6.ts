// LOOK reading texts for units 1–6 (the rules every text follows are in look-reading-texts.ts).
import type { LookReadingText } from './look-reading-texts';

export const LOOK_READING_TEXTS_U1_U6: readonly LookReadingText[] = [
  {
    unit: 1,
    lines: ['This is my bag.', 'It is red.', 'My book is in the bag.'],
    questions: [
      { prompt: 'What color is the bag?', choices: ['red', 'blue', 'green'], answer: 'red' },
      { prompt: 'What is in the bag?', choices: ['book', 'bed', 'lion'], answer: 'book' },
    ],
  },
  {
    unit: 2,
    lines: ['My ball is red.', 'It is big.', 'I like my ball.'],
    questions: [
      { prompt: 'What is big and red?', choices: ['ball', 'doll', 'kite'], answer: 'ball' },
      { prompt: 'What do I like?', choices: ['ball', 'car', 'train'], answer: 'ball' },
    ],
  },
  {
    unit: 3,
    lines: ['He is a teacher.', 'She is a doctor.', 'I like my teacher.'],
    questions: [
      {
        prompt: 'Who is a teacher?',
        choices: ['he', 'she', 'they'],
        answer: 'he',
      },
      {
        prompt: 'Who is a doctor?',
        choices: ['she', 'he', 'they'],
        answer: 'she',
      },
    ],
  },
  {
    unit: 4,
    lines: ['This is my mom.', 'She has a big bag.', 'I like my mom.'],
    questions: [
      { prompt: 'Who has a big bag?', choices: ['mom', 'dad', 'baby'], answer: 'mom' },
      { prompt: 'What is big?', choices: ['bag', 'book', 'pen'], answer: 'bag' },
    ],
  },
  {
    unit: 5,
    lines: ['My hand is big.', 'I have two hands.', 'I like my hands.'],
    questions: [
      {
        prompt: 'How many hands do I have?',
        choices: ['two', 'three', 'ten'],
        answer: 'two',
      },
      { prompt: 'What is big?', choices: ['hand', 'nose', 'mouth'], answer: 'hand' },
    ],
  },
  {
    unit: 6,
    lines: ['This is my kitchen.', 'The table is in the kitchen.', 'I like my kitchen.'],
    questions: [
      {
        prompt: 'Where is the table?',
        choices: ['kitchen', 'bedroom', 'bathroom'],
        answer: 'kitchen',
      },
      {
        prompt: 'What is in the kitchen?',
        choices: ['table', 'garden', 'bath'],
        answer: 'table',
      },
    ],
  },
];
