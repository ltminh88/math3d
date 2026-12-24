// More Look question-pattern sentences, Starter + units 1–6: a second
// scene for every pattern, self-written on the same templates and rules
// as look-patterns-questions-u1-u6.ts (he/she split included).
import type { LookPatternSentence } from './look-patterns';

export const LOOK_STARTER_PATTERN_SENTENCES_MORE: readonly LookPatternSentence[] = [
  { words: ['I', 'am', 'three'], question: 'How old are you?' },
  { words: ['Hi,', 'I', 'am', 'great'], question: 'How are you?' },
  { words: ['I', 'am', 'four'], question: 'How old are you?' },
  { words: ['I', 'am', 'five'], question: 'How old are you?' },
  { words: ['I', 'am', 'six'], question: 'How old are you?' },
  { words: ['I', 'am', 'ten'], question: 'How old are you?' },
  { words: ['Hello,', 'I', 'am', 'happy'], question: 'How are you?' },
  { words: ['Hi,', 'I', 'am', 'fine'], question: 'How are you?' },
  { words: ['Hello,', 'I', 'am', 'eight'], question: 'How old are you?' },
];

export const LOOK_PATTERN_QUESTION_SENTENCES_MORE_U1_U6: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  1: [
    { words: ['Is', 'it', 'a', 'crayon'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'notebook'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'lunchbox'], question: 'Yes, it is.' },
    { words: ['Are', 'these', 'your', 'scissors'], question: 'Yes, they are.' },
    { words: ['Is', 'it', 'glue'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'sharpener'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'paper'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'classroom'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'pen'], question: 'Yes, it is.' },
  ],
  2: [
    { words: ['Is', 'this', 'your', 'balloon'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'puzzle'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'drum'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'bear'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'bike'], question: 'Yes, it is.' },
    { words: ['Are', 'these', 'your', 'blocks'], question: 'Yes, they are.' },
    { words: ['Is', 'this', 'your', 'bat'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'game'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'marble'], question: 'Yes, it is.' },
  ],
  3: [
    { words: ['Is', 'she', 'a', 'pilot'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'nurse'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'an', 'artist'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'your', 'doctor'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'a', 'student'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'your', 'friend'], question: 'Yes, he is.' },
    { words: ['Is', 'he', 'your', 'classmate'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'your', 'friend'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'your', 'teacher'], question: 'Yes, he is.' },
  ],
  4: [
    { words: ['Is', 'this', 'her', 'baby'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'his', 'family'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'grandma'], question: 'Yes, she is.' },
    { words: ['Are', 'these', 'his', 'uncles'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'her', 'aunts'], question: 'Yes, they are.' },
    { words: ['Is', 'this', 'your', 'mom'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'your', 'dad'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'your', 'sister'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'your', 'brother'], question: 'Yes, he is.' },
  ],
  5: [
    { words: ['Do', 'robots', 'have', 'arms'], question: 'Yes, they do.' },
    { words: ['Do', 'balls', 'have', 'feet'], question: "No, they don't." },
    { words: ['Do', 'dinosaurs', 'have', 'legs'], question: 'Yes, they do.' },
    { words: ['Do', 'skeletons', 'have', 'hair'], question: "No, they don't." },
    { words: ['Do', 'dolls', 'have', 'hair'], question: 'Yes, they do.' },
    { words: ['Do', 'trains', 'have', 'ears'], question: "No, they don't." },
    { words: ['Do', 'robots', 'have', 'eyes'], question: 'Yes, they do.' },
    { words: ['Do', 'balls', 'have', 'arms'], question: "No, they don't." },
    { words: ['Do', 'dolls', 'have', 'eyes'], question: 'Yes, they do.' },
  ],
  6: [
    { words: ["Where's", 'the', 'garden'], question: "It's near the house." },
    { words: ["Where's", 'the', 'house'], question: "It's near the garden." },
    { words: ["Where's", 'the', 'door'], question: "It's near the window." },
    { words: ["Where's", 'the', 'clock'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'window'], question: "It's in the bedroom." },
    { words: ["Where's", 'the', 'bath'], question: "It's in the bathroom." },
    { words: ["Where's", 'the', 'cabinet'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'shower'], question: "It's in the bathroom." },
    { words: ["Where's", 'the', 'living', 'room'], question: "It's in the house." },
  ],
};
