// Own-written extra-book items for stages 43–47 (food and the clothes-and-food review), from the
// words those stages have taught; entries fill a slot by its effective skill and kind.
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

export const LOOK_EX_OWN_ITEMS_BLOCK_3_FOOD: readonly LookExOwnEntry[] = [
  // Stage 43 (food, first half).
  builder(43, 'I like apples.', 'apple'),
  builder(43, 'I eat a banana.', 'banana'),
  builder(43, 'I like juice.', 'juice'),
  judge(43, 'These are bananas.', true, ['banana', 'banana']),
  judge(43, 'These are lemons.', false, ['cake', 'cake']),
  builder(43, 'I want a pizza.', 'pizza'),
  builder(43, 'I have a cake.', 'cake'),
  // Stage 44 (food, reading).
  read(
    44,
    ['I have two bananas.', 'I drink milk.'],
    'How many bananas do I have?',
    ['two', 'one', 'three'],
    'two',
  ),
  read(
    44,
    ['I have three potatoes.', 'I eat rice.'],
    'How many potatoes do I have?',
    ['three', 'two', 'one'],
    'three',
  ),
  read(
    44,
    ['I have two bananas.', 'I have one lemon.'],
    'How many lemons do I have?',
    ['one', 'two', 'three'],
    'one',
  ),
  read(
    44,
    ['I have one salad.', 'I have two cakes.'],
    'How many salads do I have?',
    ['one', 'two', 'three'],
    'one',
  ),
  builder(44, 'We eat our pizza.', 'pizza'),
  builder(44, 'I like my salad.', 'salad'),
  builder(44, 'We make juice.', 'juice'),
  builder(44, 'I eat my bread.', 'bread'),
  builder(44, 'We like our bread.', 'bread'),
  builder(44, 'I see my cake.', 'cake'),
  read(
    44,
    ['We have three cakes.', 'I have one apple.'],
    'How many cakes do we have?',
    ['two', 'three', 'one'],
    'three',
  ),
  // Stage 45 (food, second half).
  builder(45, 'I eat my rice.', 'rice'),
  builder(45, 'We eat our grapes.', 'grapes'),
  builder(45, 'I see a lemon.', 'lemon'),
  builder(45, 'We eat our cheese.', 'cheese'),
  builder(45, 'I want grapes.', 'grapes'),
  builder(45, 'I want salad.', 'salad'),
  builder(45, 'I like milk.', 'milk'),
  builder(45, 'We like our cake.', 'cake'),
  builder(45, 'I have my apple.', 'apple'),
  builder(45, 'I like my pizza.', 'pizza'),
  builder(45, 'We have our milk.', 'milk'),
  builder(45, 'I eat my egg.', 'egg'),
  // Stage 46 (food review).
  builder(46, 'We want soup.', 'soup'),
  builder(46, 'I like chicken.', 'chicken'),
  builder(46, 'I like my egg.', 'egg'),
  read(
    46,
    ['We have four eggs.', 'I have three apples.'],
    'How many apples do I have?',
    ['three', 'two', 'four'],
    'three',
  ),
  read(
    46,
    ['I have one pizza.', 'I have two bananas.'],
    'How many pizzas do I have?',
    ['one', 'two', 'three'],
    'one',
  ),
  // Stage 47 (clothes and food review).
  judge(47, 'These are pencils.', true, ['pencil', 'pencil']),
  builder(47, 'I want my shirt.', 'shirt'),
  read(
    47,
    ['My shirt is blue.', 'My hat is red.'],
    'What color is my hat?',
    ['red', 'blue', 'black'],
    'red',
  ),
  read(
    47,
    ['I drink water.', 'I eat two apples.'],
    'How many apples do I eat?',
    ['two', 'one', 'three'],
    'two',
  ),
  builder(47, 'I like my hat.', 'hat'),
  judge(47, 'These are cakes.', false, ['banana', 'banana']),
];
