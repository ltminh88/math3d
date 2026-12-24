// More Look question-pattern sentences, Starter + units 1–6: a second
// scene for every pattern, self-written on the same templates and rules
// as look-patterns-questions-u1-u6.ts (he/she split included).
import type { LookPatternSentence } from './look-patterns';

export const LOOK_STARTER_PATTERN_SENTENCES_MORE: readonly LookPatternSentence[] = [
  { words: ['I', 'am', 'big'], question: 'How are you?' },
  { words: ['I', 'am', 'small'], question: 'How are you?' },
  { words: ['I', 'am', 'four'], question: 'How old are you?' },
  { words: ['I', 'am', 'five'], question: 'How old are you?' },
  { words: ['I', 'am', 'six'], question: 'How old are you?' },
  { words: ['I', 'am', 'ten'], question: 'How old are you?' },
  { words: ['Hello', 'I', 'am', 'happy'], question: 'How are you?' },
  { words: ['Hi', 'I', 'am', 'fine'], question: 'How are you?' },
  { words: ['Hello', 'I', 'am', 'eight'], question: 'How old are you?' },
];

export const LOOK_PATTERN_QUESTION_SENTENCES_MORE_U1_U6: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  1: [
    { words: ['Is', 'it', 'a', 'crayon'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'notebook'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'a', 'lunchbox'], question: 'Yes, it is.' },
    { words: ['Is', 'it', 'scissors'], question: 'Yes, it is.' },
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
    { words: ['Is', 'this', 'your', 'computer'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'bat'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'game'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'your', 'marble'], question: 'Yes, it is.' },
  ],
  3: [
    { words: ['Is', 'she', 'a', 'pilot'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'nurse'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'an', 'artist'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'a', 'woman'], question: 'Yes, she is.' },
    { words: ['Is', 'she', 'a', 'student'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'friend'], question: 'Yes, he is.' },
    { words: ['Is', 'he', 'a', 'boy'], question: 'Yes, he is.' },
    { words: ['Is', 'she', 'a', 'girl'], question: 'Yes, she is.' },
    { words: ['Is', 'he', 'a', 'man'], question: 'Yes, he is.' },
  ],
  4: [
    { words: ['Is', 'this', 'her', 'baby'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'his', 'family'], question: 'Yes, it is.' },
    { words: ['Is', 'this', 'her', 'friend'], question: 'Yes, she is.' },
    { words: ['Are', 'these', 'his', 'parents'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'her', 'twins'], question: 'Yes, they are.' },
    { words: ['Is', 'this', 'your', 'mom'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'your', 'dad'], question: 'Yes, he is.' },
    { words: ['Is', 'this', 'your', 'sister'], question: 'Yes, she is.' },
    { words: ['Is', 'this', 'your', 'brother'], question: 'Yes, he is.' },
  ],
  5: [
    { words: ['Does', 'she', 'have', 'hands'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'feet'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'ears'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'legs'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'arms'], question: 'Yes, she does.' },
    { words: ['Does', 'she', 'have', 'fingers'], question: 'Yes, she does.' },
    { words: ['Does', 'he', 'have', 'thumbs'], question: 'Yes, he does.' },
    { words: ['Does', 'he', 'have', 'eyes'], question: 'Yes, he does.' },
    { words: ['Does', 'she', 'have', 'hair'], question: 'Yes, she does.' },
  ],
  6: [
    { words: ["Where's", 'the', 'garden'], question: "It's near the house." },
    { words: ["Where's", 'the', 'house'], question: "It's near the garden." },
    { words: ["Where's", 'the', 'door'], question: "It's in the bedroom." },
    { words: ["Where's", 'the', 'clock'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'window'], question: "It's in the bedroom." },
    { words: ["Where's", 'the', 'bath'], question: "It's in the bathroom." },
    { words: ["Where's", 'the', 'cabinet'], question: "It's in the kitchen." },
    { words: ["Where's", 'the', 'shower'], question: "It's in the bathroom." },
    { words: ["Where's", 'the', 'living', 'room'], question: "It's in the house." },
  ],
};
