// LOOK reading texts for units 1–6, two per unit (the rules every text follows are in
// look-reading-texts.ts). A unit's second text is another scene: other people, things or places.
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
    unit: 1,
    lines: ['My pencil is yellow.', 'It is on the desk.', 'My eraser is in the lunchbox.'],
    questions: [
      {
        prompt: 'What color is the pencil?',
        choices: ['yellow', 'green', 'purple'],
        answer: 'yellow',
      },
      { prompt: 'Where is the eraser?', choices: ['lunchbox', 'bag', 'box'], answer: 'lunchbox' },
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
    unit: 2,
    lines: ['My kite is green.', 'My robot is in the box.', 'The box is big.'],
    questions: [
      { prompt: 'What color is the kite?', choices: ['green', 'red', 'blue'], answer: 'green' },
      { prompt: 'What is in the box?', choices: ['robot', 'doll', 'car'], answer: 'robot' },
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
    unit: 3,
    lines: ['This man is a farmer.', 'He has a big hat.', 'This woman is a cook.'],
    questions: [
      { prompt: 'Who is a cook?', choices: ['she', 'he', 'they'], answer: 'she' },
      { prompt: 'What is big?', choices: ['hat', 'bag', 'ball'], answer: 'hat' },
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
    unit: 4,
    lines: ['This is my grandpa.', 'He has a small dog.', 'The dog is brown.'],
    questions: [
      {
        prompt: 'Who has a small dog?',
        choices: ['grandpa', 'grandma', 'dad'],
        answer: 'grandpa',
      },
      { prompt: 'What color is the dog?', choices: ['brown', 'black', 'white'], answer: 'brown' },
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
    unit: 5,
    lines: ['I have ten fingers.', 'My nose is small.', 'My eyes are brown.'],
    questions: [
      {
        prompt: 'How many fingers do I have?',
        choices: ['ten', 'four', 'six'],
        answer: 'ten',
      },
      { prompt: 'What is small?', choices: ['nose', 'hand', 'foot'], answer: 'nose' },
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
  {
    unit: 6,
    lines: ['The lamp is in the bedroom.', 'The cat is on the bed.', 'The bed is small.'],
    questions: [
      {
        prompt: 'Where is the lamp?',
        choices: ['bedroom', 'bathroom', 'garden'],
        answer: 'bedroom',
      },
      { prompt: 'What is on the bed?', choices: ['cat', 'dog', 'clock'], answer: 'cat' },
    ],
  },
];
