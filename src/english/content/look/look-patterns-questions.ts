// The 12 Look question patterns + the Starter answers (Phase 2B,
// self-written): a second bank per unit, on the researcher's question
// templates — the question form of each unit's pattern, plus a Starter bank
// answering "How are you?". Every sentence is 3–4 words with all-distinct
// words and ends with the fill blank. Every sentence carries the displayed
// line the item shows: for the question banks the short answer to the
// question the sentence asks ("Yes, it is."), for the Starter bank the
// question the sentence answers ("How are you?"); the line never contains
// the blank word. American spelling.
//
// The answers agree with bank 1 wherever both speak: U3 keeps the same
// he/she mapping (he → teacher/farmer/driver, she → doctor/cook/singer),
// U10 keeps like/don't-like (yes to apples/milk/bread/juice, no to
// fish/eggs), U8 keeps can/can't (no to pig/fly and chicken/swim), U11
// keeps no sharks — its other blanks (turtles, sandcastles, buckets,
// coconuts, starfish) are items bank 1 never negates, so they answer yes.
import type { LookPatternSentence } from './look-patterns';

/** Starter answers to "How are you?" (the 13th bank; the spec counts 72). */
export const LOOK_STARTER_PATTERN_SENTENCES: readonly LookPatternSentence[] = [
  { words: ['I', 'am', 'fine'], question: 'How are you?' },
  { words: ['I', 'am', 'good'], question: 'How are you?' },
  { words: ['I', 'am', 'happy'], question: 'How are you?' },
  { words: ['I', 'am', 'great'], question: 'How are you?' },
  { words: ['I', 'am', 'sad'], question: 'How are you?' },
  { words: ['I', 'am', 'tired'], question: 'How are you?' },
];

/** Unit number (1–12) → its question-form sentences. */
export const LOOK_PATTERN_QUESTION_SENTENCES: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  // U1: Is it a ___? — Yes, it is.
  1: [
    { words: ['Is', 'it', 'a', 'pen'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'an', 'eraser'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'book'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'bag'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'pencil'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'ruler'], question: 'Yes, it is.' },
  ],
  // U2: Is this your ___? — Yes, it is.
  2: [
    { words: ['Is', 'this', 'your', 'ball'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'doll'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'kite'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'robot'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'car'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'train'], question: 'Yes, it is.' },
  ],
  // U3: Is he/she a ___? — Yes, he/she is. (Same he/she map as bank 1.)
  3: [
    { words: ['Is', 'he', 'a', 'teacher'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'doctor'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'farmer'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'cook'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'driver'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'singer'], question: 'Yes, she is.' },
  ],
  // U4: Is this his/her ___? — Yes, he/she is.
  4: [
    { words: ['Is', 'this', 'his', 'brother'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'sister'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'dad'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'mom'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'grandpa'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'grandma'], question: 'Yes, she is.' },
  ],
  // U5: Does he/she have ___? — Yes, he/she does.
  5: [
    { words: ['Does', 'he', 'have', 'hands'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'feet'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'ears'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'eyes'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'arms'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'legs'], question: 'Yes, she does.' },
  ],
  // U6: Where's the ___? — a real short answer ("It's in the house.").
  6: [
    { words: ["Where's", 'the', 'kitchen'], question: "It's in the house." },
    { words: ["Where's", 'the', 'bedroom'], question: "It's upstairs." },
    { words: ["Where's", 'the', 'bathroom'], question: "It's in the house." },
    { words: ["Where's", 'the', 'chair'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'table'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'lamp'], question: "It's in the bedroom." },
  ],
  // U7: Is there a ___? — Yes, there is.
  7: [
    { words: ['Is', 'there', 'a', 'school'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'park'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'hospital'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'bank'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'store'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'library'], question: 'Yes, there is.' },
  ],
  // U8: Can a ___ ___? — Yes, it can. / No, it can't. (Same as bank 1.)
  8: [
    { words: ['Can', 'a', 'duck', 'swim'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'horse', 'run'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'pig', 'fly'], question: "No, it can't." },
    { words: ['Can', 'a', 'sheep', 'jump'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'chicken', 'swim'], question: "No, it can't." },
    { words: ['Can', 'a', 'goat', 'climb'], question: 'Yes, it can.' },
  ],
  // U9: Are these your ___? — Yes, they are.
  9: [
    { words: ['Are', 'these', 'your', 'shoes'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'pants'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'socks'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'gloves'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'boots'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'sunglasses'], question: 'Yes, they are.' },
  ],
  // U10: Do you like ___? — Yes, I do. / No, I don't. (Same as bank 1.)
  10: [
    { words: ['Do', 'you', 'like', 'apples'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'milk'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'fish'], question: "No, I don't." },
    { words: ['Do', 'you', 'like', 'eggs'], question: "No, I don't." },
    { words: ['Do', 'you', 'like', 'bread'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'juice'], question: 'Yes, I do.' },
  ],
  // U11: Are there any ___? — Yes, there are. / No, there aren't.
  // No sharks on this beach (bank 1 agrees); the other blanks are items
  // bank 1 never negates.
  11: [
    { words: ['Are', 'there', 'any', 'turtles'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'sandcastles'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'buckets'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'coconuts'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'starfish'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'sharks'], question: "No, there aren't." },
  ],
  // U12: Can you ___? — Yes, I can, except fly: no, I can't (a person
  // can't fly; bank 1 agrees — a pig can't fly). (Bare verbs; swim/run/jump/
  // fly/sing are U8 bank words, dance is a U12 bank word.)
  12: [
    { words: ['Can', 'you', 'swim'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'sing'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'dance'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'run'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'jump'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'fly'], question: "No, I can't." },
  ],
};

/** All Look question-form sentences, flat (for the schema test's spelling sweep). */
export const LOOK_PATTERN_QUESTION_SENTENCE_LIST: readonly LookPatternSentence[] = Object.values(
  LOOK_PATTERN_QUESTION_SENTENCES,
).flat();
