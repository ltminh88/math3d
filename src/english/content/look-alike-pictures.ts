// Words whose picture a child could take for another word's: a duck is also a bird, a nap is also a
// bed, a wave says hello and goodbye. A board or a true/false picture about one of them does not
// show the other, because then two answers would be right and only one would count. Words that are
// only taught side by side, with pictures of their own (pen and pencil, doctor and nurse), are not
// listed.
import type { EnglishWord } from '../english-types';

/** For each word, the other words whose picture shows it as well. */
export const ALSO_SHOWN_BY: Readonly<Record<string, readonly string[]>> = {
  // people
  girl: ['sister', 'brother', 'hair', 'go to school'],
  brother: ['go to school'],
  child: ['boy', 'girl', 'brother', 'sister'],
  cousin: ['boy', 'girl', 'brother', 'sister'],
  friend: [
    'classmate',
    'child',
    'cousin',
    'boy',
    'girl',
    'brother',
    'sister',
    'man',
    'woman',
    'twins',
    'parents',
  ],
  man: ['uncle', 'pilot'],
  woman: ['aunt', 'teacher', 'artist'],
  father: ['uncle'],
  dad: ['uncle'],
  mom: ['aunt'],
  family: ['parents'],
  queen: ['princess'],
  monster: ['zombie', 'vampire', 'yeti'],
  // faces and the body
  face: ['happy', 'sad', 'hungry', 'yummy', 'tired', 'sleep', 'ill', 'quiet', 'fine'],
  happy: ['yummy', 'fine'],
  hungry: ['yummy'],
  sleep: ['tired', 'nap'],
  nap: ['tired'],
  head: ['face', 'hair'],
  eye: ['look'],
  mouth: ['tongue'],
  hand: ['finger', 'thumb'],
  finger: ['thumb'],
  body: ['skeleton'],
  // greetings
  hello: ['hi', 'goodbye'],
  hi: ['goodbye'],
  fine: ['good'],
  // school and home
  book: ['notebook'],
  write: ['pen', 'ink', 'quiz'],
  pen: ['ink'],
  pencil: ['quiz'],
  table: ['desk'],
  bed: ['nap', 'bedroom'],
  bathroom: ['bath', 'shower'],
  bath: ['shower'],
  jug: ['kettle', 'vase'],
  kettle: ['vase'],
  key: ['unlock'],
  up: ['upstairs'],
  egg: ['yolk', 'eat breakfast'],
  yolk: ['eat breakfast'],
  eat: ['eat breakfast'],
  // outdoors
  sun: ['wake up', 'good morning'],
  moon: ['night'],
  cloud: ['rain', 'storm'],
  rain: ['storm'],
  snow: ['yeti'],
  leaf: ['leaves'],
  beach: ['island'],
  sea: ['ocean'],
  // the town and the road
  school: ['go to school'],
  shop: ['store', 'market'],
  store: ['market'],
  bank: ['museum'],
  park: ['playground'],
  car: ['taxi', 'van'],
  van: ['taxi', 'bus', 'ambulance'],
  boat: ['ship'],
  // animals
  bird: ['duck', 'quack', 'quail', 'owl', 'parrot', 'ostrich', 'chicken', 'fly'],
  duck: ['quack', 'quail'],
  bear: ['panda', 'koala', 'teddy', 'teddy bear'],
  panda: ['koala'],
  insect: ['ant', 'butterfly', 'spider', 'bee'],
  fish: ['whale', 'shark'],
  monkey: ['gorilla'],
  // clothes
  hat: ['cap', 'sun hat'],
  cap: ['sun hat'],
  shirt: ['t-shirt', 'uniform', 'vest'],
  uniform: ['vest'],
  pants: ['jeans'],
  shoes: ['boots'],
  // play, shapes and colours
  ball: ['volleyball', 'tennis', 'marble', 'beach ball'],
  tennis: ['racket'],
  'draw a picture': ['paint a picture'],
  heart: ['pink'],
  circle: ['red', 'blue', 'green', 'yellow', 'black', 'white'],
  apple: ['tomato'],
};

/** True when a picture of one word could be taken for the other word. */
export function wordsLookAlike(a: string, b: string): boolean {
  return Boolean(ALSO_SHOWN_BY[a]?.includes(b) || ALSO_SHOWN_BY[b]?.includes(a));
}

/** True when two words' pictures could be taken for each other, or are the same one. */
export function picturesLookAlike(
  a: Pick<EnglishWord, 'word' | 'picture'>,
  b: Pick<EnglishWord, 'word' | 'picture'>,
): boolean {
  return (a.picture !== null && a.picture === b.picture) || wordsLookAlike(a.word, b.word);
}
