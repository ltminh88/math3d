// The 12 Look sentence patterns (two-modes Phase 4, self-written): one bank
// per unit, on the researcher's templates. Every sentence is 3–4 words with
// all-distinct words (so its one correct order is unique) and ends with the
// fill blank; every sentence carries the question prompt the item shows, and
// the question never contains the blank word. American spelling (color).

import { LOOK_PATTERN_SENTENCES_MORE_U1_U6 } from './look-patterns-more-u1-u6';
import { LOOK_PATTERN_SENTENCES_MORE_U7_U12 } from './look-patterns-more-u7-u12';
import { LOOK_PATTERN_SENTENCES_U7_U12 } from './look-patterns-u7-u12';

/** One pattern sentence: the words in order, and its displayed line. Bank 1
 * (look-patterns.ts) shows a question the sentence answers ("What's this?");
 * bank 2 (look-patterns-questions.ts) shows the short answer to the question
 * the sentence asks ("Yes, it is."; U6 answers where the thing is, e.g.
 * "It's in the house."). The line never contains the blank. */
export interface LookPatternSentence {
  readonly words: readonly string[];
  readonly question: string;
}

/** Unit number (1–12) → its own sentences. */
const LOOK_PATTERN_SENTENCES_U1_U6: Readonly<Record<number, readonly LookPatternSentence[]>> = {
  // U1: What's this? — It's a ___.
  1: [
    { words: ["It's", 'a', 'pen'], question: "What's this?" },
    { words: ["It's", 'an', 'eraser'], question: "What's this?" },
    { words: ["It's", 'a', 'book'], question: "What's this?" },
    { words: ["It's", 'a', 'bag'], question: "What's this?" },
    { words: ["It's", 'a', 'pencil'], question: "What's this?" },
    { words: ["It's", 'a', 'ruler'], question: "What's this?" },
    { words: ["It's", 'a', 'crayon'], question: "What's this?" },
    { words: ["It's", 'a', 'notebook'], question: "What's this?" },
    { words: ["It's", 'a', 'lunchbox'], question: "What's this?" },
  ],
  // U2: This is my ___. — Whose toy is this?
  2: [
    { words: ['This', 'is', 'my', 'ball'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'doll'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'kite'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'robot'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'car'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'train'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'balloon'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'puzzle'], question: 'Whose toy is this?' },
    { words: ['This', 'is', 'my', 'drum'], question: 'Whose toy is this?' },
  ],
  // U3: He's / She's a ___. — Who is he? / Who is she?
  3: [
    { words: ["He's", 'a', 'teacher'], question: 'Who is he?' },
    { words: ["She's", 'a', 'doctor'], question: 'Who is she?' },
    { words: ["He's", 'a', 'farmer'], question: 'Who is he?' },
    { words: ["She's", 'a', 'cook'], question: 'Who is she?' },
    { words: ["He's", 'a', 'driver'], question: 'Who is he?' },
    { words: ["She's", 'a', 'singer'], question: 'Who is she?' },
    { words: ["She's", 'a', 'pilot'], question: 'Who is she?' },
    { words: ["He's", 'a', 'nurse'], question: 'Who is he?' },
    { words: ["She's", 'an', 'artist'], question: 'Who is she?' },
  ],
  // U4: I have a ___. — Who is in your family?
  4: [
    { words: ['I', 'have', 'a', 'brother'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'sister'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'baby'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'grandma'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'grandpa'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'dad'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'cousin'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'an', 'aunt'], question: 'Who is in your family?' },
    { words: ['I', 'have', 'a', 'mom'], question: 'Who is in your family?' },
  ],
  // U5: This is my ___ / These are my ___s. — What body part is this?
  5: [
    { words: ['This', 'is', 'my', 'hand'], question: 'What body part is this?' },
    { words: ['This', 'is', 'my', 'nose'], question: 'What body part is this?' },
    { words: ['This', 'is', 'my', 'mouth'], question: 'What body part is this?' },
    { words: ['These', 'are', 'my', 'hands'], question: 'What body parts are these?' },
    { words: ['These', 'are', 'my', 'feet'], question: 'What body parts are these?' },
    { words: ['This', 'is', 'my', 'ear'], question: 'What body part is this?' },
    { words: ['This', 'is', 'my', 'eye'], question: 'What body part is this?' },
    { words: ['This', 'is', 'my', 'head'], question: 'What body part is this?' },
    { words: ['These', 'are', 'my', 'arms'], question: 'What body parts are these?' },
  ],
  // U6: It's in / on / under the ___. — Where is it?
  6: [
    { words: ["It's", 'in', 'the', 'kitchen'], question: 'Where is it?' },
    { words: ["It's", 'in', 'the', 'bedroom'], question: 'Where is it?' },
    { words: ["It's", 'in', 'the', 'bathroom'], question: 'Where is it?' },
    { words: ["It's", 'on', 'the', 'chair'], question: 'Where is it?' },
    { words: ["It's", 'on', 'the', 'table'], question: 'Where is it?' },
    { words: ["It's", 'under', 'the', 'chair'], question: 'Where is it?' },
    { words: ["It's", 'in', 'the', 'garden'], question: 'Where is it?' },
    { words: ["It's", 'on', 'the', 'bed'], question: 'Where is it?' },
    { words: ["It's", 'in', 'the', 'house'], question: 'Where is it?' },
  ],
};

/** Unit number (1–12) → its own sentences. */
export const LOOK_PATTERN_SENTENCES: Readonly<Record<number, readonly LookPatternSentence[]>> = {
  ...Object.fromEntries(
    Object.entries(LOOK_PATTERN_SENTENCES_U1_U6).map(([unit, sentences]) => [
      unit,
      [...sentences, ...(LOOK_PATTERN_SENTENCES_MORE_U1_U6[Number(unit)] ?? [])],
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(LOOK_PATTERN_SENTENCES_U7_U12).map(([unit, sentences]) => [
      unit,
      [...sentences, ...(LOOK_PATTERN_SENTENCES_MORE_U7_U12[Number(unit)] ?? [])],
    ]),
  ),
};

/** All Look pattern sentences, flat (for the schema test's spelling sweep). */
export const LOOK_PATTERN_SENTENCE_LIST: readonly LookPatternSentence[] =
  Object.values(LOOK_PATTERN_SENTENCES).flat();

/** The blank word of a Look sentence (its last word). */
export const lookBlankWord = (sentence: LookPatternSentence): string =>
  sentence.words[sentence.words.length - 1] as string;
