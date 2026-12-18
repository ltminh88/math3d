// Own-written extra-book items for stages 11–15, written from the words those
// sections teach; entries fill a slot by its effective skill and kind.
import { builder, fill, judge, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const U2_PATTERN = 'en-look-u2-pattern' as const;

export const LOOK_EX_OWN_ITEMS_BLOCK_1_STAGES_11_15: readonly LookExOwnEntry[] = [
  // Stage 11 (review of the first two units).
  fill(11, U2_PATTERN, ['I', 'like', 'my', 'kite'], ['kite', 'train', 'plane']),
  fill(11, U2_PATTERN, ['We', 'see', 'a', 'train'], ['train', 'plane', 'kite']),
  fill(11, U2_PATTERN, ['We', 'have', 'a', 'plane'], ['plane', 'kite', 'train']),
  fill(11, U2_PATTERN, ['I', 'see', 'a', 'marble'], ['marble', 'plane', 'kite']),
  fill(11, U2_PATTERN, ['I', 'use', 'my', 'crayon'], ['crayon', 'train', 'plane']),
  builder(11, 'I carry my pencil.', 'pencil'),
  builder(11, 'I see my desk.', 'desk'),
  builder(11, 'I see the board.', 'board'),
  // Stage 12 (people and jobs, first half).
  builder(12, 'I see my teacher.', 'teacher'),
  builder(12, 'We need a doctor.', 'doctor'),
  builder(12, 'I help my friend.', 'friend'),
  builder(12, 'I like the artist.', 'artist'),
  builder(12, 'I help the girl.', 'girl'),
  builder(12, 'We help the boy.', 'boy'),
  builder(12, 'I love my friend.', 'friend'),
  builder(12, 'I help the man.', 'man'),
  // Stage 13 (people and jobs, second half).
  builder(13, 'We love the dinosaur.', 'dinosaur'),
  builder(13, 'I see the museum.', 'museum'),
  builder(13, 'We see the nurse.', 'nurse'),
  builder(13, 'We see the doctor.', 'doctor'),
  builder(13, 'I help the student.', 'student'),
  judge(13, 'These are museums.', true, ['museum', 'museum']),
  // Stage 14 (people and jobs, third part).
  builder(14, 'We help our teacher.', 'teacher'),
  builder(14, 'I see two students.', 'student'),
  builder(14, 'We like our friends.', 'friend'),
  builder(14, 'I like the nurse.', 'nurse'),
  builder(14, 'I like the students.', 'student'),
  builder(14, 'We hug our teacher.', 'teacher'),
  builder(14, 'I help the nurse.', 'nurse'),
  // Stage 15 (people and jobs, reading).
  builder(15, 'We see two robots.', 'robot'),
  builder(15, 'I like the singer.', 'singer'),
  builder(15, 'We see the firefighters.', 'firefighter'),
  builder(15, 'I like the pilot.', 'pilot'),
  read(
    15,
    ['I have eight robots.', 'We have ten robots.'],
    'How many robots do I have?',
    ['eight', 'ten', 'two'],
    'eight',
  ),
  read(
    15,
    ['I see two pilots.', 'I see eight nurses.'],
    'How many pilots do I see?',
    ['two', 'eight', 'ten'],
    'two',
  ),
  read(
    15,
    ['I see ten singers.', 'I see two drivers.'],
    'How many singers do I see?',
    ['ten', 'eight', 'two'],
    'ten',
  ),
];
