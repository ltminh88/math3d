// Spelling words for the LOOK workbook's letter tiles, chosen from the LOOK word bank: 3–5
// lower-case letters, a picture that shows the word on its own, and letters that spell no other
// bank word. A stage only spells words it has taught. From lesson 7 (workbook stage 11) on, the
// workbook spells only CVC words (consonant, short vowel, consonant).

/** The first workbook stage that spells CVC words only (U7). */
export const CVC_SPELL_FROM_STAGE = 11;

/** CVC words, in LOOK lesson order (Starter, U1, U5, U6, U8, U9, U11). */
export const CVC_SPELL_WORDS: readonly string[] = [
  'six',
  'ten',
  'red',
  'pen',
  'bag',
  'leg',
  'bed',
  'pig',
  'dog',
  'cat',
  'run',
  'hat',
  'cap',
  'sun',
];

/** Every spelling word before lesson 7: the CVC words plus longer and other short words. */
export const SPELL_WORDS: readonly string[] = [
  ...CVC_SPELL_WORDS,
  'two',
  'four',
  'five',
  'nine',
  'blue',
  'pink',
  'green',
  'brown',
  'hello',
  'book',
  'ruler',
  'desk',
  'paper',
  'ball',
  'doll',
  'kite',
  'robot',
  'car',
  'train',
  'drum',
  'bike',
  'pilot',
  'girl',
  'boy',
  'nurse',
  'baby',
  'hand',
  'foot',
  'nose',
  'mouth',
  'eye',
  'tooth',
  'door',
  'clock',
  'house',
  'bath',
  'chair',
];
