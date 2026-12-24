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
      { prompt: 'Where is the poster?', choices: ['board', 'desk', 'bag'], answer: 'board' },
    ],
  },
  {
    unit: 2,
    lines: ['My train is blue.', 'It is small.', 'I like my train.'],
    questions: [
      { prompt: 'What color is the train?', choices: ['blue', 'red', 'yellow'], answer: 'blue' },
      { prompt: 'What do I like?', choices: ['train', 'ball', 'car'], answer: 'train' },
    ],
  },
  {
    unit: 2,
    lines: ['My doll is in the box.', 'The box is small.', 'My kite is red.'],
    questions: [
      { prompt: 'What is in the box?', choices: ['doll', 'robot', 'car'], answer: 'doll' },
      { prompt: 'What color is the kite?', choices: ['red', 'green', 'blue'], answer: 'red' },
    ],
  },
  {
    unit: 3,
    lines: ['She is a singer.', 'He is a driver.', 'I like the singer.'],
    questions: [
      { prompt: 'Who is a singer?', choices: ['she', 'he', 'they'], answer: 'she' },
      { prompt: 'Who is a driver?', choices: ['he', 'she', 'they'], answer: 'he' },
    ],
  },
  {
    unit: 3,
    lines: ['This boy is a student.', 'This girl is my friend.', 'I like my friend.'],
    questions: [
      { prompt: 'Who is a student?', choices: ['he', 'she', 'they'], answer: 'he' },
      { prompt: 'What do I like?', choices: ['friend', 'boy', 'girl'], answer: 'friend' },
    ],
  },
  {
    unit: 4,
    lines: ['This is my sister.', 'She has a blue bag.', 'I like my sister.'],
    questions: [
      { prompt: 'Who has a blue bag?', choices: ['sister', 'mom', 'baby'], answer: 'sister' },
      { prompt: 'What color is the bag?', choices: ['blue', 'red', 'green'], answer: 'blue' },
    ],
  },
  {
    unit: 4,
    lines: ['This is my grandma.', 'She has a small cat.', 'The cat is black.'],
    questions: [
      { prompt: 'Who has a small cat?', choices: ['grandma', 'grandpa', 'dad'], answer: 'grandma' },
      { prompt: 'What color is the cat?', choices: ['black', 'brown', 'white'], answer: 'black' },
    ],
  },
  {
    unit: 5,
    lines: ['I have two feet.', 'My mouth is small.', 'My hair is black.'],
    questions: [
      { prompt: 'How many feet do I have?', choices: ['two', 'three', 'ten'], answer: 'two' },
      { prompt: 'What is small?', choices: ['mouth', 'nose', 'hand'], answer: 'mouth' },
    ],
  },
  {
    unit: 5,
    lines: ['My head is big.', 'I have two ears.', 'I like my ears.'],
    questions: [
      { prompt: 'What is big?', choices: ['head', 'hand', 'nose'], answer: 'head' },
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
