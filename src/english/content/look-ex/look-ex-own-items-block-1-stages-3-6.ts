// Own-written extra-book items for stages 3–6 (school things), written from the words
// those stages have taught plus everyday glue. No line copies a book sentence:
// situations, objects and questions are the writer's own, and no sentence repeats a
// generator frame with the same pictured word.
import { builder, fill, judge, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const U1_PATTERN = 'en-look-u1-pattern' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_3_6: readonly LookExOwnEntry[] = [
  // Stage 3 (school things, first half): sentence building.
  builder(3, 'I like my bag.', 'bag'),
  builder(3, 'We see a poster.', 'poster'),
  builder(3, 'I have two crayons.', 'crayon'),
  builder(3, 'I open my notebook.', 'notebook'),
  builder(3, 'I need a pencil.', 'pencil'),
  builder(3, 'I need a ruler.', 'ruler'),
  builder(3, 'I carry my lunchbox.', 'lunchbox'),
  builder(3, 'I see a big desk.', 'desk'),
  // Stage 4 (school things, reading and judging).
  read(
    4,
    ['I have a red bag.', 'I have a blue pen.'],
    'What color is my bag?',
    ['red', 'blue', 'green'],
    'red',
  ),
  read(
    4,
    ['We see a big poster.', 'We see a small desk.'],
    'What is big?',
    ['poster', 'desk', 'book'],
    'poster',
  ),
  judge(4, 'These are pencils.', true, ['pencil', 'pencil']),
  judge(4, 'These are books.', false, ['bag', 'bag']),
  fill(4, U1_PATTERN, ['I', 'have', 'a', 'red', 'pen'], ['pen', 'ruler', 'eraser']),
  fill(4, U1_PATTERN, ['We', 'see', 'a', 'red', 'poster'], ['poster', 'board', 'desk']),
  // Stage 5 (school things, picture fills).
  fill(5, U1_PATTERN, ['I', 'have', 'a', 'blue', 'book'], ['book', 'bag', 'paper']),
  fill(5, U1_PATTERN, ['We', 'see', 'a', 'brown', 'desk'], ['desk', 'board', 'poster']),
  fill(5, U1_PATTERN, ['I', 'like', 'my', 'green', 'crayon'], ['crayon', 'ruler', 'eraser']),
  fill(5, U1_PATTERN, ['This', 'is', 'my', 'ruler'], ['ruler', 'eraser', 'sharpener']),
  fill(5, U1_PATTERN, ['I', 'need', 'a', 'new', 'notebook'], ['notebook', 'paper', 'bag']),
  fill(5, U1_PATTERN, ['I', 'carry', 'my', 'blue', 'bag'], ['bag', 'book', 'desk']),
  // Stage 6 (school things, coloring and picture fills).
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'pen',
    objectDistractors: ['book', 'bag'],
    color: 'blue',
    colorDistractors: ['red', 'green'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'bag',
    objectDistractors: ['pen', 'desk'],
    color: 'red',
    colorDistractors: ['blue', 'yellow'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'book',
    objectDistractors: ['ruler', 'bag'],
    color: 'yellow',
    colorDistractors: ['green', 'orange'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'crayon',
    objectDistractors: ['desk', 'notebook'],
    color: 'purple',
    colorDistractors: ['orange', 'pink'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'desk',
    objectDistractors: ['bag', 'poster'],
    color: 'white',
    colorDistractors: ['brown', 'black'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'ruler',
    objectDistractors: ['eraser', 'sharpener'],
    color: 'green',
    colorDistractors: ['yellow', 'blue'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'pencil',
    objectDistractors: ['ruler', 'book'],
    color: 'orange',
    colorDistractors: ['purple', 'brown'],
  },
  {
    stage: 6,
    skillId: 'en-lwb-color-by-text',
    kind: 'color-by-text',
    object: 'notebook',
    objectDistractors: ['crayon', 'desk'],
    color: 'pink',
    colorDistractors: ['red', 'white'],
  },
  fill(6, U1_PATTERN, ['I', 'have', 'a', 'black', 'pen'], ['pen', 'ruler', 'eraser']),
  fill(6, U1_PATTERN, ['We', 'see', 'a', 'green', 'book'], ['book', 'bag', 'paper']),
  fill(6, U1_PATTERN, ['I', 'like', 'my', 'yellow', 'bag'], ['bag', 'lunchbox', 'desk']),
  fill(6, U1_PATTERN, ['This', 'is', 'my', 'blue', 'ruler'], ['ruler', 'eraser', 'pen']),
  fill(6, U1_PATTERN, ['I', 'need', 'a', 'pink', 'crayon'], ['crayon', 'ruler', 'sharpener']),
  fill(6, U1_PATTERN, ['We', 'open', 'our', 'notebook'], ['notebook', 'paper', 'bag']),
  fill(6, U1_PATTERN, ['I', 'use', 'my', 'sharpener'], ['sharpener', 'eraser', 'ruler']),
  fill(6, U1_PATTERN, ['I', 'see', 'a', 'white', 'poster'], ['poster', 'board', 'desk']),
  fill(6, U1_PATTERN, ['This', 'is', 'a', 'desk'], ['desk', 'board', 'poster']),
];
