// Own-written extra-book items for stages 7–10 (toys), written from the words those
// stages have taught plus everyday glue. No line copies a book sentence: situations,
// objects and questions are the writer's own, and no sentence repeats a generator
// frame with the same pictured word.
import { builder, fill } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const U2_PATTERN = 'en-look-u2-pattern' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_7_10: readonly LookExOwnEntry[] = [
  // Stage 7 (toys, first half).
  builder(7, 'I like my yo-yo.', 'yo-yo'),
  builder(7, 'We see a big robot.', 'robot'),
  builder(7, 'I have two marbles.', 'marble'),
  builder(7, 'I see my ball.', 'ball'),
  fill(7, U2_PATTERN, ['I', 'have', 'a', 'red', 'ball'], ['ball', 'kite', 'doll']),
  fill(7, U2_PATTERN, ['We', 'see', 'a', 'small', 'plane'], ['plane', 'train', 'car']),
  fill(7, U2_PATTERN, ['I', 'play', 'my', 'drum'], ['drum', 'guitar', 'bat']),
  // Stage 8 (toys, sentence building).
  builder(8, 'I like my train.', 'train'),
  builder(8, 'We see a small car.', 'car'),
  builder(8, 'I have a new doll.', 'doll'),
  builder(8, 'I like my doll.', 'doll'),
  builder(8, 'I see a big plane.', 'plane'),
  builder(8, 'We need a puzzle.', 'puzzle'),
  // Stage 9 (toys, picture fills and building).
  fill(9, U2_PATTERN, ['I', 'have', 'a', 'green', 'kite'], ['kite', 'ball', 'plane']),
  fill(9, U2_PATTERN, ['We', 'see', 'a', 'big', 'train'], ['train', 'car', 'plane']),
  fill(9, U2_PATTERN, ['I', 'like', 'my', 'robot'], ['robot', 'doll', 'ball']),
  builder(9, 'I need my kite.', 'kite'),
  builder(9, 'I hug my robot.', 'robot'),
  builder(9, 'I carry my ball.', 'ball'),
  // Stage 10 (toys, picture fills and building).
  fill(10, U2_PATTERN, ['I', 'kick', 'the', 'ball'], ['ball', 'doll', 'kite']),
  fill(10, U2_PATTERN, ['I', 'have', 'a', 'yellow', 'plane'], ['plane', 'train', 'car']),
  fill(10, U2_PATTERN, ['I', 'hug', 'my', 'doll'], ['doll', 'ball', 'game']),
  fill(10, U2_PATTERN, ['I', 'need', 'my', 'bat'], ['bat', 'ball', 'marble']),
  builder(10, 'I like my plane.', 'plane'),
  builder(10, 'We see two balloons.', 'balloon'),
  builder(10, 'I have a big kite.', 'kite'),
];
