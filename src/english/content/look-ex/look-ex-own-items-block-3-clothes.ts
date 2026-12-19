// Own-written extra-book items for stages 39–42 (clothes), from the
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

export const LOOK_EX_OWN_ITEMS_BLOCK_3_CLOTHES: readonly LookExOwnEntry[] = [
  // Stage 39 (clothes, first half).
  builder(39, 'I have a hat.', 'hat'),
  builder(39, 'I wear my boots.', 'boots'),
  builder(39, 'We wear our shoes.', 'shoes'),
  builder(39, 'I like my pants.', 'pants'),
  builder(39, 'I have my cap.', 'cap'),
  builder(39, 'I like my skirt.', 'skirt'),
  builder(39, 'I want a dress.', 'dress'),
  builder(39, 'I see my shirt.', 'shirt'),
  builder(39, 'I see my shoes.', 'shoes'),
  builder(39, 'We like our socks.', 'socks'),
  // Stage 40 (clothes, reading).
  read(
    40,
    ['My shirt is red.', 'My hat is blue.'],
    'What color is my shirt?',
    ['red', 'blue', 'black'],
    'red',
  ),
  read(
    40,
    ['My dress is pink.', 'My shoes are black.'],
    'What color are my shoes?',
    ['black', 'pink', 'brown'],
    'black',
  ),
  read(
    40,
    ['I have two hats.', 'I have one coat.'],
    'How many hats do I have?',
    ['two', 'one', 'ten'],
    'two',
  ),
  builder(40, 'I wear my coat.', 'coat'),
  builder(40, 'I like my shirt.', 'shirt'),
  builder(40, 'I wear my dress.', 'dress'),
  judge(40, 'These are shirts.', false, ['coat', 'coat']),
  builder(40, 'I like my coat.', 'coat'),
  // Stage 41 (clothes, second half).
  judge(41, 'These are my hats.', true, ['hat', 'hat']),
  judge(41, 'These are coats.', false, ['hat', 'hat']),
  judge(41, 'We have these caps.', false, ['shirt', 'shirt']),
  judge(41, 'I see these shirts.', true, ['shirt', 'shirt']),
  judge(41, 'These are caps.', true, ['cap', 'cap']),
  judge(41, 'We see these caps.', false, ['coat', 'coat', 'coat']),
  judge(41, 'I have these hats.', true, ['hat', 'hat', 'hat']),
  judge(41, 'These are my shirts.', false, ['cap', 'cap']),
  judge(41, 'We have these coats.', true, ['coat', 'coat']),
  // Stage 42 (clothes review).
  builder(42, 'I wear my scarf.', 'scarf'),
  builder(42, 'I like my gloves.', 'gloves'),
  builder(42, 'We wear our gloves.', 'gloves'),
  builder(42, 'I have a scarf.', 'scarf'),
];
