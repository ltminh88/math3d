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
  builder(48, 'I have a shell.', 'shell'),
  // Stage 49 (the beach, reading).
  builder(49, 'I see a shell.', 'shell'),
  builder(49, 'We find a crab.', 'crab'),
  builder(49, 'I have a snorkel.', 'snorkel'),
  builder(49, 'I like my shell.', 'shell'),
  read(
    49,
    ['I see three crabs.', 'I see one turtle.'],
    'How many crabs do I see?',
    ['three', 'one', 'two'],
    'three',
  ),
  judge(49, 'I see three shells.', true, ['shell', 'shell', 'shell']),
  judge(49, 'This is a shell.', false, ['boat']),
  // Stage 50 (the beach, second half).
  builder(50, 'I see a turtle.', 'turtle'),
  judge(50, 'I see three boats.', false, ['boat', 'boat']),
  builder(50, 'I like my turtle.', 'turtle'),
  builder(50, 'We see our boat.', 'boat'),
  judge(50, 'I see two turtles.', true, ['turtle', 'turtle']),
  judge(50, 'This is a boat.', true, ['boat']),
  // Stage 51 (the beach review).
  builder(51, 'We like our flippers.', 'flippers'),
  builder(51, 'I like my bucket.', 'bucket'),
  builder(51, 'We have our flippers.', 'flippers'),
  judge(51, 'This is a crab.', true, ['crab']),
  // Stage 52 (activities, first half).
  builder(52, 'I like my kite.', 'kite'),
  builder(52, 'I see my kite.', 'kite'),
  builder(52, 'We make a kite.', 'kite'),
  builder(52, 'We like our ball.', 'ball'),
  builder(52, 'I like my game.', 'game'),
  // Stage 53 (activities, reading).
  builder(53, 'We open our book.', 'book'),
  builder(53, 'We eat our cake.', 'cake'),
  builder(53, 'I want a cake.', 'cake'),
  judge(53, 'I see two cakes.', true, ['cake', 'cake']),
  judge(53, 'I see three books.', true, ['book', 'book', 'book']),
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
    ['I have three pencils.', 'I have one book.'],
    'How many pencils do I have?',
    ['three', 'one', 'two'],
    'three',
  ),
  read(
    54,
    ['I see one dog.', 'I see three cats.'],
    'How many dogs do I see?',
    ['one', 'three', 'two'],
    'one',
  ),
  builder(54, 'I love my dad.', 'dad'),
  builder(54, 'I have a cat.', 'cat'),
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
  builder(54, 'I see my dad.', 'dad'),
  // Stage 55 (activities review).
  builder(55, 'I love my school.', 'school'),
  builder(55, 'I like my doll.', 'doll'),
  builder(55, 'I see my ball.', 'ball'),
  read(
    55,
    ['My ball is blue.', 'I play at school.'],
    'What color is my ball?',
    ['blue', 'red', 'green'],
    'blue',
  ),
  read(
    55,
    ['I have two dolls.', 'I have one ball.'],
    'How many dolls do I have?',
    ['two', 'one', 'four'],
    'two',
  ),
  builder(55, 'We see our school.', 'school'),
  // Stage 56 (reading extra).
  read(
    56,
    ['My cat is black.', 'I see two dogs.'],
    'What color is my cat?',
    ['black', 'white', 'red'],
    'black',
  ),
  builder(56, 'We like our cat.', 'cat'),
  builder(56, 'I see my dog.', 'dog'),
  // Stage 57 (bonus school trip).
  judge(57, 'I see three dogs.', true, ['dog', 'dog', 'dog']),
  judge(57, 'I have three dolls.', false, ['train', 'train', 'train']),
  read(
    57,
    ['I have two books.', 'I have three pencils.'],
    'How many pencils do I have?',
    ['three', 'two', 'one'],
    'three',
  ),
  read(
    57,
    ['My hat is yellow.', 'My shirt is green.'],
    'What color is my shirt?',
    ['green', 'yellow', 'blue'],
    'green',
  ),
  judge(57, 'This is a train.', true, ['train']),
];
