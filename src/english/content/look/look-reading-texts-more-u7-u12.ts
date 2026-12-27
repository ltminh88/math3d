// More LOOK reading texts for units 7–12: two more scenes per unit,
// self-written under the rules in look-reading-texts.ts.
import type { LookReadingText } from './look-reading-texts';

export const LOOK_READING_TEXTS_MORE_U7_U12: readonly LookReadingText[] = [
  {
    unit: 7,
    lines: ['There is a big library.', 'It is near my school.', 'I like the library.'],
    questions: [
      { prompt: 'What is big?', choices: ['library', 'park', 'bank'], answer: 'library' },
      { prompt: 'What is near my school?', choices: ['library', 'park', 'zoo'], answer: 'library' },
    ],
  },
  {
    unit: 7,
    lines: ['The market is near the park.', 'The park is big.', 'I like the market.'],
    questions: [
      { prompt: 'What is near the park?', choices: ['market', 'school', 'bank'], answer: 'market' },
      { prompt: 'What do I like?', choices: ['market', 'park', 'zoo'], answer: 'market' },
    ],
  },
  {
    unit: 8,
    lines: ['This is a frog.', 'The frog can jump.', 'I like the frog.'],
    questions: [
      { prompt: 'What can the frog do?', choices: ['jump', 'fly', 'sing'], answer: 'jump' },
      { prompt: 'What do I like?', choices: ['frog', 'cow', 'pig'], answer: 'frog' },
    ],
  },
  {
    unit: 8,
    lines: ['The dog can swim.', 'The dog is small.', 'I like the dog.'],
    questions: [
      { prompt: 'What can the dog do?', choices: ['swim', 'fly', 'talk'], answer: 'swim' },
      { prompt: 'What is small?', choices: ['dog', 'horse', 'cow'], answer: 'dog' },
    ],
  },
  {
    unit: 9,
    lines: ['This hat is yellow.', 'This coat is green.'],
    questions: [
      { prompt: 'What color is the hat?', choices: ['yellow', 'red', 'blue'], answer: 'yellow' },
      { prompt: 'What color is the coat?', choices: ['green', 'purple', 'black'], answer: 'green' },
    ],
  },
  {
    unit: 9,
    lines: ['Mom has a red umbrella.', 'Her shoes are black.'],
    questions: [
      { prompt: 'Who has a red umbrella?', choices: ['mom', 'dad', 'grandma'], answer: 'mom' },
      { prompt: 'What color is the umbrella?', choices: ['red', 'blue', 'green'], answer: 'red' },
    ],
  },
  {
    unit: 10,
    lines: ['I have two bananas.', 'The cake is pink.', 'I like the cake.'],
    questions: [
      { prompt: 'How many bananas do I have?', choices: ['two', 'three', 'ten'], answer: 'two' },
      {
        prompt: 'What color is the cake?',
        choices: ['pink', 'green', 'red'],
        answer: 'pink',
      },
    ],
  },
  {
    unit: 10,
    lines: ['I have a big tomato.', 'The tomato is red.', 'I like it.'],
    questions: [
      { prompt: 'What is big?', choices: ['tomato', 'apple', 'egg'], answer: 'tomato' },
      { prompt: 'What color is the tomato?', choices: ['red', 'green', 'yellow'], answer: 'red' },
    ],
  },
  {
    unit: 11,
    lines: ['My swimsuit is pink.', 'I like the beach.', 'The sun is big.'],
    questions: [
      { prompt: 'What color is the swimsuit?', choices: ['pink', 'blue', 'red'], answer: 'pink' },
      { prompt: 'What is big?', choices: ['sun', 'crab', 'shell'], answer: 'sun' },
    ],
  },
  {
    unit: 11,
    lines: ['The turtle is on the sand.', 'The turtle is small.', 'I like the turtle.'],
    questions: [
      { prompt: 'What is on the sand?', choices: ['turtle', 'crab', 'boat'], answer: 'turtle' },
      { prompt: 'What is small?', choices: ['turtle', 'whale', 'shark'], answer: 'turtle' },
    ],
  },
  {
    unit: 12,
    lines: ['I play basketball.', 'My ball is orange.', 'I like basketball.'],
    questions: [
      {
        prompt: 'What do I play?',
        choices: ['basketball', 'soccer', 'games'],
        answer: 'basketball',
      },
      { prompt: 'What color is the ball?', choices: ['orange', 'blue', 'green'], answer: 'orange' },
    ],
  },
  {
    unit: 12,
    lines: ['Grandpa has a blue bike.', 'We are happy.'],
    questions: [
      { prompt: 'Who has a blue bike?', choices: ['grandpa', 'dad', 'mom'], answer: 'grandpa' },
      { prompt: 'What color is the bike?', choices: ['blue', 'red', 'green'], answer: 'blue' },
    ],
  },
];
