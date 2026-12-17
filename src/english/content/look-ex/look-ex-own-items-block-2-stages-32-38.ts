// Own-written extra-book items for stages 32–38 (town review, animals), written from the
// words those stages have taught plus everyday glue. No line copies a book sentence:
// situations, objects and questions are the writer's own. Every entry keeps the word-choice
// rules of the generator that makes its kind (clear board pictures, builder pictures,
// true/false objects).
import { builder, judge, match, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const SENTENCE_MATCH = 'en-lwb-sentence-match' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_32_38: readonly LookExOwnEntry[] = [
  // Stage 32 (town words).
  builder(32, 'I love the big school.', 'school'),
  builder(32, 'I like the small shop.', 'shop'),
  builder(32, 'I like the small bank.', 'bank'),
  builder(32, 'We see the library.', 'library'),
  builder(32, 'We have a big playground.', 'playground'),
  builder(32, 'We like the big market.', 'market'),
  builder(32, 'I see a big hospital.', 'hospital'),
  builder(32, 'We see a small store.', 'store'),
  builder(32, 'I like the museum.', 'museum'),
  builder(32, 'We need a shop.', 'shop'),
  builder(32, 'We love the cinema.', 'cinema'),
  // Stage 33 (town review).
  match(
    33,
    SENTENCE_MATCH,
    ['cinema', 'shop', 'bank'],
    ['I like the cinema.', 'The shop is small.', 'The bank is big.'],
  ),
  builder(33, 'I like the hospital.', 'hospital'),
  builder(33, 'I see our school.', 'school'),
  judge(33, 'These are playgrounds.', true, ['playground', 'playground']),
  builder(33, 'I like the shop.', 'shop'),
  judge(33, 'These are restaurants.', false, ['cinema', 'cinema']),
  judge(33, 'These are cinemas.', false, ['museum', 'museum']),
  // Stage 34 (farm animals).
  builder(34, 'I pet the cow.', 'cow'),
  builder(34, 'We feed the duck.', 'duck'),
  builder(34, 'We wash the horse.', 'horse'),
  builder(34, 'I see the frog.', 'frog'),
  judge(34, 'The cow can walk.', true, ['cow']),
  judge(34, 'The duck can swim.', true, ['duck']),
  judge(34, 'The pig can fly.', false, ['pig']),
  builder(34, 'We wash the pig.', 'pig'),
  judge(34, 'The horse can run.', true, ['horse']),
  // Stage 35 (animals, reading).
  match(
    35,
    SENTENCE_MATCH,
    ['frog', 'bee', 'butterfly'],
    ['The frog is green.', 'The bee can fly.', 'I see a butterfly.'],
  ),
  match(
    35,
    SENTENCE_MATCH,
    ['cat', 'dog', 'rabbit'],
    ['The cat can climb.', 'My dog is big.', 'I pet my rabbit.'],
  ),
  read(
    35,
    ['The black cat can climb.', 'The brown dog can run.'],
    'What color is the cat?',
    ['black', 'brown', 'green'],
    'black',
  ),
  read(
    35,
    ['Two ducks swim.', 'The frog can jump.'],
    'How many ducks swim?',
    ['two', 'one', 'three'],
    'two',
  ),
  // Stage 36 (animals review).
  judge(36, 'The frog can jump.', true, ['frog']),
  builder(36, 'We feed the frog.', 'frog'),
  builder(36, 'I hug the rabbit.', 'rabbit'),
  builder(36, 'We pet the cat.', 'cat'),
  builder(36, 'I wash the cow.', 'cow'),
  builder(36, 'We hug the dog.', 'dog'),
  // Stage 37 (animals, reading).
  builder(37, 'We feed the rabbit.', 'rabbit'),
  builder(37, 'We pet the chicken.', 'chicken'),
  builder(37, 'I feed the goat.', 'goat'),
  judge(37, 'The rabbit can fly.', false, ['rabbit']),
  judge(37, 'The dog can run.', true, ['dog']),
  read(
    37,
    ['The brown mouse is small.', 'The black horse is big.'],
    'What color is the mouse?',
    ['brown', 'black', 'green'],
    'brown',
  ),
  // Stage 38 (reading extra).
  builder(38, 'We find the bird.', 'bird'),
  builder(38, 'We pet the goat.', 'goat'),
  builder(38, 'I hug the cat.', 'cat'),
  read(
    38,
    ['Three sheep walk.', 'The goat can climb.'],
    'How many sheep walk?',
    ['three', 'two', 'four'],
    'three',
  ),
  read(
    38,
    ['The brown frog can jump.', 'The butterfly can fly.'],
    'What color is the frog?',
    ['brown', 'green', 'yellow'],
    'brown',
  ),
];
