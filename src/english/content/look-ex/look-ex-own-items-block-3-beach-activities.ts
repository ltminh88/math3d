// Own-written extra-book items for stages 48–57 (the beach, activities, the last reading
// extra and the bonus), written from the words those stages have taught. Entries fill a
// script slot by its effective skill and kind, so a slot with an own fallback takes
// entries of the fallback's kind. No line copies a book sentence: situations, objects
// and questions are the writer's own.
import type { LookExOwnEntry } from './look-ex-own-item-types';

const builder = (stage: number, sentence: string, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
  sentence,
  word,
});
const judge = (
  stage: number,
  sentence: string,
  answer: boolean,
  pictureWords: readonly string[],
): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-true-false',
  kind: 'true-false',
  sentence,
  answer,
  pictureWords,
});
const read = (
  stage: number,
  text: readonly string[],
  question: string,
  choices: readonly string[],
  answer: string,
): LookExOwnEntry => ({
  stage,
  skillId: 'en-look-read-answer',
  kind: 'read-and-answer',
  text,
  question,
  choices,
  answer,
});

export const LOOK_EX_OWN_ITEMS_BLOCK_3_BEACH_ACTIVITIES: readonly LookExOwnEntry[] = [
  // Stage 48 (the beach, first half).
  builder(48, 'I have a crab.', 'crab'),
  builder(48, 'We like our boat.', 'boat'),
  read(
    48,
    ['I have two shells.', 'I have one boat.'],
    'How many shells do I have?',
    ['two', 'one', 'three'],
    'two',
  ),
  read(
    48,
    ['My boat is blue.', 'My shell is pink.'],
    'What color is my boat?',
    ['blue', 'pink', 'red'],
    'blue',
  ),
  builder(48, 'I want a shell.', 'shell'),
  // Stage 49 (the beach, reading).
  builder(49, 'I see a shell.', 'shell'),
  builder(49, 'We find a crab.', 'crab'),
  builder(49, 'I have a snorkel.', 'snorkel'),
  builder(49, 'I like my shell.', 'shell'),
  read(
    49,
    ['I see three crabs.', 'I see one turtle.'],
    'How many crabs do I see?',
    ['one', 'three', 'two'],
    'three',
  ),
  judge(49, 'These are shells.', true, ['shell', 'shell', 'shell']),
  builder(49, 'I want a boat.', 'boat'),
  // Stage 50 (the beach, second half).
  builder(50, 'I see a turtle.', 'turtle'),
  judge(50, 'These are sharks.', false, ['boat', 'boat']),
  builder(50, 'I like my turtle.', 'turtle'),
  builder(50, 'We see our boat.', 'boat'),
  judge(50, 'These are turtles.', true, ['turtle', 'turtle']),
  builder(50, 'I have a boat.', 'boat'),
  // Stage 51 (the beach review).
  builder(51, 'We like our flippers.', 'flippers'),
  builder(51, 'I like my bucket.', 'bucket'),
  builder(51, 'We have our flippers.', 'flippers'),
  judge(51, 'These are crabs.', true, ['crab', 'crab']),
  // Stage 52 (activities, first half).
  builder(52, 'I like my kite.', 'kite'),
  builder(52, 'I want a game.', 'game'),
  builder(52, 'We make a kite.', 'kite'),
  builder(52, 'I see a bike.', 'bike'),
  builder(52, 'I like my game.', 'game'),
  // Stage 53 (activities, reading).
  builder(53, 'We open our book.', 'book'),
  builder(53, 'We eat our cake.', 'cake'),
  builder(53, 'I want a cake.', 'cake'),
  judge(53, 'These are kites.', true, ['kite', 'kite']),
  builder(53, 'We want a book.', 'book'),
  builder(53, 'I like my book.', 'book'),
  // Stage 54 (activities, second half).
  read(
    54,
    ['My book is blue.', 'My bag is green.'],
    'What color is my book?',
    ['blue', 'green', 'red'],
    'blue',
  ),
  read(
    54,
    ['I see three pens.', 'I have one notebook.'],
    'How many pens do I see?',
    ['five', 'three', 'two'],
    'three',
  ),
  read(
    54,
    ['I see one rabbit.', 'I see three birds.'],
    'How many rabbits do I see?',
    ['one', 'three', 'two'],
    'one',
  ),
  builder(54, 'We want a bike.', 'bike'),
  builder(54, 'I want a kite.', 'kite'),
  read(
    54,
    ['I like my bag.', 'My bag is red.'],
    'What color is my bag?',
    ['red', 'blue', 'green'],
    'red',
  ),
  read(
    54,
    ['I have two books.', 'I have one bag.'],
    'How many books do I have?',
    ['two', 'one', 'three'],
    'two',
  ),
  read(
    54,
    ['I see two cats.', 'I see one dog.'],
    'How many cats do I see?',
    ['two', 'one', 'three'],
    'two',
  ),
  builder(54, 'I see a game.', 'game'),
  // Stage 55 (activities review).
  builder(55, 'We see our kite.', 'kite'),
  builder(55, 'I like my bike.', 'bike'),
  builder(55, 'We have our game.', 'game'),
  read(
    55,
    ['My doll is blue.', 'I play at school.'],
    'What color is my doll?',
    ['blue', 'red', 'green'],
    'blue',
  ),
  read(
    55,
    ['I have two dolls.', 'I have one kite.'],
    'How many dolls do I have?',
    ['two', 'one', 'four'],
    'two',
  ),
  builder(55, 'I see my book.', 'book'),
  // Stage 56 (reading extra).
  read(
    56,
    ['My cat is black.', 'I see two chickens.'],
    'What color is my cat?',
    ['black', 'white', 'red'],
    'black',
  ),
  builder(56, 'We play our game.', 'game'),
  read(
    56,
    ['My kite is red.', 'My book is blue.'],
    'What color is my kite?',
    ['red', 'blue', 'green'],
    'red',
  ),
  // Stage 57 (bonus school trip).
  judge(57, 'These are books.', true, ['book', 'book']),
  judge(57, 'These are bikes.', false, ['kite', 'kite', 'kite']),
  read(
    57,
    ['I see three guitars.', 'The classroom is big.'],
    'How many guitars do I see?',
    ['three', 'two', 'one'],
    'three',
  ),
  read(
    57,
    ['My dress is yellow.', 'My jeans are blue.'],
    'What color are my jeans?',
    ['blue', 'yellow', 'green'],
    'blue',
  ),
  read(
    57,
    ['My book is green.', 'My kite is yellow.'],
    'What color is my book?',
    ['green', 'yellow', 'blue'],
    'green',
  ),
];
