// More LOOK reading texts for units 1–6: two more scenes per unit,
// self-written under the rules in look-reading-texts.ts.
import type { LookReadingText } from './look-reading-texts';

export const LOOK_READING_TEXTS_MORE_U1_U6: readonly LookReadingText[] = [
  {
    unit: 1,
    lines: ['My ruler is blue.', 'It is in my bag.', 'I like my ruler.'],
    questions: [
      { prompt: 'What color is the ruler?', choices: ['blue', 'red', 'green'], answer: 'blue' },
      { prompt: 'What is in the bag?', choices: ['ruler', 'pen', 'book'], answer: 'ruler' },
    ],
  },
  {
    unit: 1,
    lines: ['This is my classroom.', 'The board is big.', 'The poster is on the board.'],
    questions: [
      { prompt: 'What is big?', choices: ['board', 'desk', 'bag'], answer: 'board' },
      { prompt: 'What is on the board?', choices: ['poster', 'ruler', 'pen'], answer: 'poster' },
    ],
  },
  {
    unit: 2,
    lines: ['I have three balloons.', 'One balloon is pink.', 'My drum is big.'],
    questions: [
      {
        prompt: 'How many balloons do I have?',
        choices: ['three', 'two', 'four'],
        answer: 'three',
      },
      { prompt: 'What is big?', choices: ['drum', 'ball', 'kite'], answer: 'drum' },
    ],
  },
  {
    unit: 2,
    lines: ['My bear is on the bike.', 'The bike is red.', 'I like my bike.'],
    questions: [
      {
        prompt: 'What is on the bike?',
        choices: ['bear', 'doll', 'ball'],
        answer: 'bear',
      },
      { prompt: 'What color is the bike?', choices: ['red', 'blue', 'green'], answer: 'red' },
    ],
  },
  {
    unit: 3,
    lines: ['She is a singer.', 'He is a driver.', 'The singer is happy.'],
    questions: [
      { prompt: 'Who is a singer?', choices: ['she', 'he', 'they'], answer: 'she' },
      { prompt: 'Who is a driver?', choices: ['he', 'she', 'they'], answer: 'he' },
    ],
  },
  {
    unit: 3,
    lines: ['She is a pilot.', 'She has a plane.', 'The plane is white.'],
    questions: [
      { prompt: 'Who is a pilot?', choices: ['she', 'he', 'they'], answer: 'she' },
      { prompt: 'What color is the plane?', choices: ['white', 'blue', 'red'], answer: 'white' },
    ],
  },
  {
    unit: 4,
    lines: ['My dad is a cook.', 'He has a hat.', 'The hat is white.'],
    questions: [
      { prompt: 'Who is a cook?', choices: ['dad', 'mom', 'grandpa'], answer: 'dad' },
      { prompt: 'What color is the hat?', choices: ['white', 'black', 'red'], answer: 'white' },
    ],
  },
  {
    unit: 4,
    lines: ['I have two big brothers.', 'My mom is a nurse.', 'My family is happy.'],
    questions: [
      { prompt: 'How many brothers do I have?', choices: ['two', 'three', 'four'], answer: 'two' },
      { prompt: 'Who is a nurse?', choices: ['mom', 'dad', 'grandma'], answer: 'mom' },
    ],
  },
  {
    unit: 5,
    lines: ['My doll has a small face.', 'My doll has black hair.', 'I like my doll.'],
    questions: [
      { prompt: 'What is small?', choices: ['face', 'nose', 'hand'], answer: 'face' },
      { prompt: 'What color is the hair?', choices: ['black', 'brown', 'yellow'], answer: 'black' },
    ],
  },
  {
    unit: 5,
    lines: ['My foot is big.', 'I have two ears.', 'I like my ears.'],
    questions: [
      { prompt: 'What is big?', choices: ['foot', 'hand', 'nose'], answer: 'foot' },
      { prompt: 'How many ears do I have?', choices: ['two', 'four', 'six'], answer: 'two' },
    ],
  },
  {
    unit: 6,
    lines: ['The TV is in the bedroom.', 'The mirror is in the bathroom.', 'I like my house.'],
    questions: [
      {
        prompt: 'Where is the TV?',
        choices: ['bedroom', 'kitchen', 'garden'],
        answer: 'bedroom',
      },
      {
        prompt: 'Where is the mirror?',
        choices: ['bathroom', 'bedroom', 'garden'],
        answer: 'bathroom',
      },
    ],
  },
  {
    unit: 6,
    lines: ['My bed is in the bedroom.', 'The clock is on the table.', 'The table is big.'],
    questions: [
      {
        prompt: 'Where is the bed?',
        choices: ['bedroom', 'bathroom', 'garden'],
        answer: 'bedroom',
      },
      { prompt: 'What is on the table?', choices: ['clock', 'cat', 'dog'], answer: 'clock' },
    ],
  },
];
