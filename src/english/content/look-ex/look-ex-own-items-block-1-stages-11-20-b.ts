// Own-written extra-book items for stages 16–20, written from the words those
// sections teach; entries fill a slot by its effective skill and kind.
import { builder, judge, match, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const SENTENCE_MATCH = 'en-lwb-sentence-match' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_16_20: readonly LookExOwnEntry[] = [
  // Stage 17 (family, reading).
  match(
    17,
    SENTENCE_MATCH,
    ['dad', 'sister', 'cousin'],
    ['I hug my dad.', 'I help my sister.', 'I see my cousin.'],
  ),
  match(
    17,
    SENTENCE_MATCH,
    ['mom', 'uncle', 'cousin'],
    ['I love my mom.', 'I hug my uncle.', 'I help my cousin.'],
  ),
  match(
    17,
    SENTENCE_MATCH,
    ['grandma', 'dad', 'cousin'],
    ['I love my grandma.', 'I help my dad.', 'I hug my cousin.'],
  ),
  read(
    17,
    ['I have two grandpas.', 'I have three cousins.'],
    'How many grandpas do I have?',
    ['two', 'three', 'ten'],
    'two',
  ),
  read(
    17,
    ['We have two cousins.', 'I have one aunt.'],
    'How many cousins do we have?',
    ['two', 'one', 'ten'],
    'two',
  ),
  read(
    17,
    ['I have two uncles.', 'We have one baby.'],
    'How many uncles do I have?',
    ['two', 'one', 'ten'],
    'two',
  ),
  // Stage 18 (family things).
  builder(18, 'I carry my book.', 'book'),
  builder(18, 'I carry my kite.', 'kite'),
  builder(18, 'I like my mom.', 'mom'),
  builder(18, 'I use my pencil.', 'pencil'),
  judge(18, 'We see these kites.', true, ['kite', 'kite']),
  judge(18, 'I have these pencils.', false, ['book', 'book']),
  // Stage 19 (family, reading).
  builder(19, 'We love our baby.', 'baby'),
  builder(19, 'I hug my brother.', 'brother'),
  builder(19, 'I like our car.', 'car'),
  builder(19, 'I hug my mom.', 'mom'),
  judge(19, 'We have these cars.', true, ['car', 'car']),
  judge(19, 'These are bikes.', false, ['car', 'car']),
  read(
    19,
    ['I have two bikes.', 'I have one car.'],
    'How many bikes do I have?',
    ['two', 'one', 'ten'],
    'two',
  ),
  read(
    19,
    ['I have two aunts.', 'I have four cousins.'],
    'How many aunts do I have?',
    ['two', 'four', 'ten'],
    'two',
  ),
  read(
    19,
    ['I have one brother.', 'I have two sisters.'],
    'How many sisters do I have?',
    ['two', 'one', 'ten'],
    'two',
  ),
  // Stage 20 (reading extra).
  builder(20, 'We see a car.', 'car'),
  builder(20, 'I want a new bike.', 'bike'),
  builder(20, 'We hug our friends.', 'friend'),
  builder(20, 'I like my computer.', 'computer'),
  builder(20, 'I love my bike.', 'bike'),
  builder(20, 'We see our friends.', 'friend'),
  builder(20, 'We need a computer.', 'computer'),
];
