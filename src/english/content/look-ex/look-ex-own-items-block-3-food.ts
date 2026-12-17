// Own-written extra-book items for stages 43–47 (food and the clothes-and-food review), from the
// words those stages have taught; entries fill a slot by its effective skill and kind.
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

export const LOOK_EX_OWN_ITEMS_BLOCK_3_FOOD: readonly LookExOwnEntry[] = [
  // Stage 43 (food, first half).
  builder(43, 'I like apples.', 'apple'),
  builder(43, 'I eat a banana.', 'banana'),
  builder(43, 'I drink my juice.', 'juice'),
  judge(43, 'This is a banana.', true, ['banana']),
  judge(43, 'This is a lemon.', false, ['cake']),
  spell(43, 'red'),
  judge(43, 'This is a pizza.', true, ['pizza']),
  // Stage 44 (food, reading).
  spell(44, 'cat'),
  read(
    44,
    ['I eat rice.', 'I drink juice.'],
    'What do I drink?',
    ['juice', 'bread', 'rice'],
    'juice',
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
  builder(44, 'We drink our juice.', 'juice'),
  builder(44, 'I eat my bread.', 'bread'),
  builder(44, 'We like our bread.', 'bread'),
  builder(44, 'I see my cake.', 'cake'),
  read(
    44,
    ['I have one cake.', 'I have two apples.'],
    'How many cakes do I have?',
    ['one', 'two', 'three'],
    'one',
  ),
  // Stage 45 (food, second half).
  letter(45, 'apple'),
  letter(45, 'banana'),
  letter(45, 'pizza'),
  spell(45, 'pig'),
  builder(45, 'I like grapes.', 'grapes'),
  builder(45, 'We eat our salad.', 'salad'),
  builder(45, 'I drink my milk.', 'milk'),
  builder(45, 'We like our cake.', 'cake'),
  builder(45, 'I eat my apple.', 'apple'),
  builder(45, 'I like my pizza.', 'pizza'),
  builder(45, 'We drink our milk.', 'milk'),
  builder(45, 'I eat my egg.', 'egg'),
  // Stage 46 (food review).
  builder(46, 'We eat our rice.', 'rice'),
  builder(46, 'I like chicken.', 'chicken'),
  spell(46, 'dog'),
  read(
    46,
    ['I have three eggs.', 'I have two apples.'],
    'How many apples do I have?',
    ['two', 'three', 'four'],
    'two',
  ),
  match(46, 'en-look-u10-words', ['apple', 'banana', 'pizza']),
  // Stage 47 (clothes and food review).
  judge(47, 'I see two bananas.', true, ['banana', 'banana']),
  judge(47, 'This is a shirt.', false, ['hat']),
  read(
    47,
    ['My shirt is blue.', 'My hat is red.'],
    'What color is my hat?',
    ['red', 'blue', 'black'],
    'red',
  ),
  read(
    47,
    ['I drink water.', 'I eat bread.'],
    'What do I drink?',
    ['water', 'bread', 'milk'],
    'water',
  ),
  builder(47, 'I like my hat.', 'hat'),
  {
    stage: 47,
    skillId: 'en-lwb-word-search',
    kind: 'word-search',
    words: ['shirt', 'apple', 'hat', 'cake', 'socks'],
  },
];
