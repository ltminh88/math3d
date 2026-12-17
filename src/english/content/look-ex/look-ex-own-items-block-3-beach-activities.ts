// Own-written extra-book items for stages 48–57 (the beach, activities, the last reading
// extra and the bonus), written from the words those stages have taught. Entries fill a
// script slot by its effective skill and kind, so a slot with an own fallback takes
// entries of the fallback's kind. No line copies a book sentence: situations, objects
// and questions are the writer's own.
import type { EnglishSkillId } from '../../english-types';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const letter = (stage: number, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-look-phonics-initial',
  kind: 'letter-pick',
  word,
});
const spell = (stage: number, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-spell',
  kind: 'order-words',
  word,
});
const builder = (stage: number, sentence: string, word: string): LookExOwnEntry => ({
  stage,
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
  sentence,
  word,
});
const match = (
  stage: number,
  skillId: EnglishSkillId,
  words: readonly [string, string, string],
): LookExOwnEntry => ({ stage, skillId, kind: 'match-pairs', words });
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
  builder(48, 'I see a crab.', 'crab'),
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
  spell(48, 'sun'),
  // Stage 49 (the beach, reading).
  builder(49, 'I see a shell.', 'shell'),
  builder(49, 'We see our crab.', 'crab'),
  builder(49, 'I have a snorkel.', 'snorkel'),
  match(49, 'en-look-u11-words', ['crab', 'shell', 'boat']),
  read(
    49,
    ['I see three crabs.', 'I see one turtle.'],
    'How many crabs do I see?',
    ['three', 'one', 'two'],
    'three',
  ),
  judge(49, 'I see three shells.', true, ['shell', 'shell', 'shell']),
  spell(49, 'leg'),
  // Stage 50 (the beach, second half).
  match(50, 'en-look-u11-words', ['crab', 'boat', 'sea']),
  match(50, 'en-look-u11-words', ['shell', 'turtle', 'bucket']),
  spell(50, 'ten'),
  builder(50, 'I see a turtle.', 'turtle'),
  judge(50, 'I see three boats.', false, ['boat', 'boat']),
  match(50, 'en-look-u11-words', ['boat', 'shell', 'sea']),
  // Stage 51 (the beach review).
  builder(51, 'We like our flippers.', 'flippers'),
  builder(51, 'I like my bucket.', 'bucket'),
  match(51, 'en-look-u11-words', ['flippers', 'snorkel', 'bucket']),
  judge(51, 'This is a crab.', true, ['crab']),
  // Stage 52 (activities, first half).
  match(52, 'en-look-u12-words', ['dance', 'sing', 'kite']),
  match(52, 'en-look-u12-words', ['paint a picture', 'sing a song', 'fly a kite']),
  builder(52, 'I like my kite.', 'kite'),
  builder(52, 'We fly our kite.', 'kite'),
  spell(52, 'six'),
  // Stage 53 (activities, reading).
  spell(53, 'pen'),
  builder(53, 'I read my book.', 'book'),
  builder(53, 'We eat our cake.', 'cake'),
  match(53, 'en-look-u12-words', ['dance', 'game', 'kite']),
  judge(53, 'I see three books.', true, ['book', 'book', 'book']),
  builder(53, 'I like my book.', 'book'),
  // Stage 54 (activities, second half).
  letter(54, 'dance'),
  letter(54, 'crab'),
  letter(54, 'shell'),
  letter(54, 'boat'),
  spell(54, 'bed'),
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
  builder(55, 'I like my school.', 'school'),
  builder(55, 'I like my doll.', 'doll'),
  builder(55, 'I see my ball.', 'ball'),
  read(
    55,
    ['I play at school.', 'I read in the classroom.'],
    'Where do I play?',
    ['school', 'classroom', 'park'],
    'school',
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
    ['I see one cat.', 'I see two dogs.'],
    'How many dogs do I see?',
    ['two', 'one', 'three'],
    'two',
  ),
  builder(56, 'We like our cat.', 'cat'),
  builder(56, 'I like my cat.', 'cat'),
  // Stage 57 (bonus school trip).
  judge(57, 'I see three dogs.', true, ['dog', 'dog', 'dog']),
  judge(57, 'This is a train.', false, ['boat']),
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
