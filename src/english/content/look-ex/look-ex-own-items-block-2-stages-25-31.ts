// Own-written extra-book items for stages 25–31 (home, review, town), written from the
// words those stages have taught plus everyday glue. No line copies a book sentence:
// situations, objects and questions are the writer's own. Every entry keeps the word-choice
// rules of the generator that makes its kind (clear board pictures, picture-fill wrong
// words, builder pictures, true/false objects).

import { builder, fill, judge, match, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { LOOK_EX_OWN_ITEMS_THIN_STAGE_28 } from './look-ex-own-items-thin-stages';

const SENTENCE_MATCH = 'en-lwb-sentence-match' as const;
const U6_PATTERN = 'en-look-u6-pattern' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_2_STAGES_25_31: readonly LookExOwnEntry[] = [
  // Stage 25 (rooms at home).
  match(
    25,
    SENTENCE_MATCH,
    ['bath', 'bed', 'door'],
    ['I wash in the bath.', 'I have a bed.', 'Please close the door.'],
  ),
  match(
    25,
    SENTENCE_MATCH,
    ['mirror', 'window', 'clock'],
    ['We have a mirror.', 'We open the window.', 'The clock is small.'],
  ),
  match(
    25,
    SENTENCE_MATCH,
    ['table', 'chair', 'house'],
    ['We need a table.', 'Put the chair in the kitchen.', 'I love my house.'],
  ),
  fill(
    25,
    U6_PATTERN,
    ['The', 'bed', 'is', 'in', 'the', 'bedroom'],
    ['bedroom', 'bathroom', 'kitchen'],
  ),
  fill(
    25,
    U6_PATTERN,
    ['The', 'bath', 'is', 'in', 'the', 'bathroom'],
    ['bathroom', 'bedroom', 'kitchen'],
  ),
  fill(
    25,
    U6_PATTERN,
    ['The', 'cabinet', 'is', 'in', 'the', 'bedroom'],
    ['bedroom', 'bathroom', 'kitchen'],
  ),
  // Stage 26 (things in rooms).
  builder(26, 'We close the cabinet.', 'cabinet'),
  builder(26, 'I see the mirror.', 'mirror'),
  builder(26, 'We carry the chair.', 'chair'),
  builder(26, 'I use the table.', 'table'),
  builder(26, 'We close the door.', 'door'),
  builder(26, 'We like the clock.', 'clock'),
  // Stage 27 (home review).
  match(
    27,
    SENTENCE_MATCH,
    ['mirror', 'window', 'door'],
    ['The mirror is big.', 'The window is small.', 'The door is big.'],
  ),
  match(
    27,
    SENTENCE_MATCH,
    ['table', 'chair', 'clock'],
    ['The table is big.', 'The chair is small.', 'I see the clock.'],
  ),
  match(
    27,
    SENTENCE_MATCH,
    ['bed', 'bath', 'house'],
    ['My bed is big.', 'The bath is small.', 'Our house is big.'],
  ),
  // Stage 28 (home, reading).
  read(
    28,
    ['The clock is in the bedroom.', 'The mirror is in the bathroom.'],
    'What is in the bedroom?',
    ['clock', 'mirror', 'shower'],
    'clock',
  ),
  read(
    28,
    ['The mirror is in the bedroom.', 'The clock is in the kitchen.'],
    'What is in the kitchen?',
    ['clock', 'mirror', 'bed'],
    'clock',
  ),
  read(
    28,
    ['The chair is in the bedroom.', 'The table is in the kitchen.'],
    'Where is the chair?',
    ['bedroom', 'kitchen', 'bathroom'],
    'bedroom',
  ),
  read(
    28,
    ['Our house is big.', 'The bathroom is small.'],
    'What is small?',
    ['bathroom', 'house', 'dinosaur'],
    'bathroom',
  ),
  fill(
    28,
    U6_PATTERN,
    ['The', 'shower', 'is', 'in', 'the', 'bathroom'],
    ['bathroom', 'bedroom', 'kitchen'],
  ),
  fill(
    28,
    U6_PATTERN,
    ['Our', 'bath', 'is', 'in', 'the', 'bathroom'],
    ['bathroom', 'bedroom', 'kitchen'],
  ),
  fill(
    28,
    U6_PATTERN,
    ['The', 'window', 'is', 'in', 'the', 'bedroom'],
    ['bathroom', 'bedroom', 'kitchen'],
  ),
  // Stage 29 (body and home review).
  builder(29, 'We carry the table.', 'table'),
  builder(29, 'We see the door.', 'door'),
  builder(29, 'I see the clock.', 'clock'),
  match(
    29,
    SENTENCE_MATCH,
    ['bed', 'chair', 'door'],
    ['I see my bed.', 'The chair is small.', 'My door is new.'],
  ),
  match(
    29,
    SENTENCE_MATCH,
    ['mirror', 'window', 'table'],
    ['I like the mirror.', 'We close the window.', 'The table is big.'],
  ),
  builder(29, 'We need the chair.', 'chair'),
  match(
    29,
    SENTENCE_MATCH,
    ['clock', 'door', 'table'],
    ['The clock is big.', 'I close the door.', 'We need a table.'],
  ),
  // Stage 30 (places in town).
  builder(30, 'I love my school.', 'school'),
  builder(30, 'I like the big bridge.', 'bridge'),
  builder(30, 'We like the playground.', 'playground'),
  builder(30, 'We love the small market.', 'market'),
  builder(30, 'I see a small shop.', 'shop'),
  builder(30, 'We see a big bank.', 'bank'),
  builder(30, 'I like the library.', 'library'),
  builder(30, 'We see a big museum.', 'museum'),
  judge(30, 'These are shops.', true, ['shop', 'shop']),
  judge(30, 'These are banks.', false, ['school', 'school']),
  judge(30, 'These are hospitals.', true, ['hospital', 'hospital']),
  judge(30, 'These are stores.', false, ['bridge', 'bridge']),
  // Stage 31 (town, reading).
  judge(31, 'These are schools.', true, ['school', 'school']),
  judge(31, 'These are museums.', false, ['restaurant', 'restaurant']),
  judge(31, 'These are markets.', true, ['market', 'market']),
  judge(31, 'These are bridges.', false, ['playground', 'playground']),
  read(
    31,
    ['We play at the park.', 'We read at the library.'],
    'Where do we play?',
    ['park', 'library', 'hospital'],
    'park',
  ),
  read(
    31,
    ['The shop is small.', 'The market is big.'],
    'What is small?',
    ['shop', 'market', 'hospital'],
    'shop',
  ),
  read(
    31,
    ['The bank is big.', 'The shop is small and new.'],
    'What is new?',
    ['shop', 'bank', 'school'],
    'shop',
  ),
  builder(31, 'I see a big school.', 'school'),
  builder(31, 'We need the library.', 'library'),
  builder(31, 'I see the playground.', 'playground'),
  ...LOOK_EX_OWN_ITEMS_THIN_STAGE_28,
];
