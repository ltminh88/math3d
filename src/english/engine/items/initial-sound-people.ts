// Person pictures for the same-initial-sound generator (see
// initial-sound-item.ts): the data-derived set of words whose picture is a
// person, so a grid shows at most one human figure.
import { LOOK_PHONICS_INITIAL, LOOK_PHONICS_SHORT_VOWELS } from '../../content/look/look-phonics';
import { LOOK_WORD_BANK } from '../../content/look/look-units';
import { ENGLISH_TOPIC_WORDS } from '../../content/topics';
import { ENGLISH_WORD_BANK } from '../../content/word-bank';

/**
 * First code points of person pictures: a role emoji (🧑‍🚀, 👩‍🏫) starts with
 * its person base, so the base alone identifies the picture. 'run'/'walk'
 * are person actions (🏃/🚶), not objects.
 */
const PERSON_PICTURE_BASES = new Set([
  '👨',
  '👩',
  '👦',
  '👧',
  '👵',
  '👴',
  '👶',
  '🧒',
  '🧑',
  '👱',
  '👸',
  '🥷',
  '🧚',
  '🦸',
  '🧙',
  '🏃',
  '🚶',
  // R273: 👷 (worker) is a person too — its picture is a single code point,
  // not a ZWJ role, so the base list is the only place it can be caught.
  '👷',
]);

/** Whether a bank picture shows a person (an SVG drawing cannot tell — false). */
const isPersonPicture = (picture: string): boolean => {
  if (picture.startsWith('data:')) return false;
  const first = [...picture][0];
  return first !== undefined && PERSON_PICTURE_BASES.has(first);
};

/**
 * Words whose picture is a person (R272: derived from the data, not listed
 * by hand — the family topic, plus every bank/phonics word whose picture is
 * a person emoji). A grid shows at most one human figure (R271), so the set
 * must cover every person word that can appear in a grid: the hand list
 * missed mother, father, queen, king, astronaut, pirate, nurse, pilot,
 * princess, so the derivation is the fix, not a longer list.
 */
const HUMAN_WORDS: ReadonlySet<string> = new Set([
  ...ENGLISH_TOPIC_WORDS.family,
  ...ENGLISH_WORD_BANK.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_WORD_BANK.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_PHONICS_INITIAL.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map((w) =>
    w.word.toLowerCase(),
  ),
  ...LOOK_PHONICS_SHORT_VOWELS.filter((w) => w.picture !== null && isPersonPicture(w.picture)).map(
    (w) => w.word.toLowerCase(),
  ),
  // Person words whose picture is an object or a drawing, so the picture
  // cannot tell: king (a crown 👑), pirate (a flag 🏴‍☠️), nurse, princess
  // and friend (SVG drawings), vet (a stethoscope 🩺), driver (a car 🚗).
  // Listed here with their bank pictures noted — everything else comes
  // from the data above.
  'king',
  'pirate',
  'nurse',
  'princess',
  'friend',
  'vet',
  'driver',
  // yoga's picture is a person in a pose (🧘), a base the list above misses.
  'yoga',
]);

/** Whether a word's picture is a person (see HUMAN_WORDS). */
export function isHumanWord(word: string): boolean {
  return HUMAN_WORDS.has(word.toLowerCase());
}
