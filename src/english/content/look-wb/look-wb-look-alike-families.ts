// LOOK bank words whose pictures a child could mix up at a glance. A workbook board or set of
// choices shows at most one word of each family, so every picture points to one word only.

export const LOOK_ALIKE_FAMILIES: readonly (readonly string[])[] = [
  ['book', 'notebook', 'read a book', 'library', 'write a story'],
  ['cake', 'make a cake', 'candy', 'ice cream'],
  ['fish', 'go fishing', 'shark', 'whale', 'turtle', 'octopus'],
  ['lunch', 'lunchbox', 'tray'],
  ['eat', 'restaurant', 'kitchen', 'egg', 'soup'],
  ['school', 'classroom'],
  ['swim', 'swimming pool', 'swimsuit', 'sea', 'ocean', 'beach', 'island'],
  ['ball', 'marble', 'play soccer', 'beach ball', 'play basketball'],
  ['kite', 'fly a kite'],
  ['bike', 'ride a bike'],
  ['mom', 'woman', 'aunt', 'grandma', 'sister', 'girl'],
  ['dad', 'man', 'uncle', 'grandpa', 'brother', 'boy'],
  ['shop', 'store', 'market'],
  ['house', 'bedroom', 'living room'],
  ['bath', 'bathroom', 'shower'],
  ['hello', 'hi', 'goodbye'],
  ['good morning', 'sun', 'beach'],
  ['good night', 'bed', 'bedroom', 'tired'],
  ['pen', 'pencil', 'crayon', 'draw a picture', 'paint a picture'],
  [
    'teacher',
    'doctor',
    'farmer',
    'cook',
    'singer',
    'driver',
    'pilot',
    'nurse',
    'artist',
    'police officer',
    'firefighter',
    'worker',
    'student',
  ],
  ['hat', 'cap', 'sun hat'],
  ['shirt', 't-shirt'],
  ['pants', 'jeans'],
  ['dress', 'skirt'],
  ['hand', 'finger', 'thumb'],
  ['head', 'face', 'fine'],
  ['child', 'cousin', 'kid', 'boy', 'brother', 'friend', 'classmate'],
  ['parents', 'family'],
  ['bird', 'duck', 'chicken'],
];

/** True when two words share a look-alike family (or are the same word). */
export function lookAlike(a: string, b: string): boolean {
  if (a === b) return true;
  return LOOK_ALIKE_FAMILIES.some((family) => family.includes(a) && family.includes(b));
}
