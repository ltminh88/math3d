// The Look question patterns, Starter + units 1–6 (split from
// look-patterns-questions.ts): the question form of each unit's
// pattern, plus a Starter bank answering "How are you?" and
// "How old are you?". Every sentence is
// 3–4 words with all-distinct words and ends with the fill blank. Every
// sentence carries the displayed line the item shows: for the question banks
// the short answer to the question the sentence asks ("Yes, it is."), for
// the Starter bank the question the sentence answers ("How are you?"); the
// line never contains the blank word. American spelling.
//
// The answers agree with bank 1 wherever both speak: U3 keeps the same
// he/she split (bank 1: he → teacher/farmer/driver/nurse, she →
// doctor/cook/singer/pilot; bank 2: he → worker, she → firefighter/classmate).
// (U8/U11/U12 notes live with their units in
// look-patterns-questions-u7-u12.ts.)
import type { LookPatternSentence } from './look-patterns';

/** Starter answers to "How are you?" (the 13th bank; the spec counts 72). */
export const LOOK_STARTER_PATTERN_SENTENCES: readonly LookPatternSentence[] = [
  { words: ['I', 'am', 'fine'], question: 'How are you?' },
  { words: ['I', 'am', 'good'], question: 'How are you?' },
  { words: ['I', 'am', 'happy'], question: 'How are you?' },
  { words: ['I', 'am', 'great'], question: 'How are you?' },
  { words: ['I', 'am', 'sad'], question: 'How are you?' },
  { words: ['I', 'am', 'tired'], question: 'How are you?' },
  { words: ['I', 'am', 'seven'], question: 'How old are you?' },
  { words: ['I', 'am', 'eight'], question: 'How old are you?' },
  { words: ['I', 'am', 'nine'], question: 'How old are you?' },
];

/** Unit number (1–6) → its question-form sentences. */
export const LOOK_PATTERN_QUESTION_SENTENCES_U1_U6: Readonly<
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
    { words: ['Is', 'it', 'a', 'desk'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'board'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'poster'], question: 'Yes, it is.' },
  ],
  // U2: Is this your ___? — Yes, it is.
  2: [
    { words: ['Is', 'this', 'your', 'ball'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'doll'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'kite'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'robot'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'car'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'train'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'guitar'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'yo-yo'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'plane'], question: 'Yes, it is.' },
  ],
  // U3: Is he/she a ___? — Yes, he/she is. (Jobs are split across he/she
  // in both banks — see the map at the top of this file.)
  3: [
    { words: ['Is', 'he', 'a', 'teacher'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'doctor'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'farmer'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'cook'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'driver'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'singer'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'a', 'firefighter'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'a', 'classmate'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'worker'], question: 'Yes, he is.' },
  ],
  // U4: Is this his/her ___? — Yes, he/she is.
  4: [
    { words: ['Is', 'this', 'his', 'brother'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'sister'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'dad'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'mom'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'grandpa'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'her', 'grandma'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'her', 'cousin'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'her', 'aunt'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'uncle'], question: 'Yes, he is.' },
  ],
  // U5: Does he/she have ___? — Yes, he/she does.
  5: [
    { words: ['Does', 'he', 'have', 'hands'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'feet'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'ears'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'eyes'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'arms'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'legs'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'fingers'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'thumbs'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'hair'], question: 'Yes, he does.' },
  ],
  // U6: Where's the ___? — a real short answer ("It's in the house.").
  6: [
    { words: ["Where's", 'the', 'kitchen'], question: "It's in the house." },
    { words: ["Where's", 'the', 'bedroom'], question: "It's upstairs." },
    { words: ["Where's", 'the', 'bathroom'], question: "It's in the house." },
    { words: ["Where's", 'the', 'chair'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'table'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'lamp'], question: "It's in the bedroom." },
    { words: ["Where's", 'the', 'bed'], question: "It's in the bedroom." },
    { words: ["Where's", 'the', 'TV'], question: "It's in the living room." },
    { words: ["Where's", 'the', 'mirror'], question: "It's in the bathroom." },
  ],
};
