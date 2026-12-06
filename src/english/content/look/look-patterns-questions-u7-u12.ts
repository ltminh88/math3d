// The Look question patterns, units 7–12 (split from
// look-patterns-questions.ts in E4 PR a). Same shape as the Starter + U1–U6
// half: every sentence is 3–4 words with all-distinct words and ends with
// the fill blank; the displayed line is the short answer to the question the
// sentence asks. American spelling. Merged with the other half in
// look-patterns-questions.ts, which keeps the old export names.
//
// The answers agree with bank 1 wherever both speak: U8 keeps can/can't
// (no to pig/fly and duck/climb), U10 keeps like/don't-like (yes to
// apples/milk/bread/juice, no to fish/eggs), U11 keeps no sharks — its
// other blanks (turtles, sandcastles, buckets, coconuts, starfish) are items
// bank 1 never negates, so they answer yes.
import type { LookPatternSentence } from './look-patterns';

/** Unit number (7–12) → its question-form sentences. */
export const LOOK_PATTERN_QUESTION_SENTENCES_U7_U12: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  // U7: Is there a ___? — Yes, there is.
  7: [
    { words: ['Is', 'there', 'a', 'school'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'park'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'hospital'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'bank'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'store'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'library'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'cinema'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'zoo'], question: 'Yes, there is.' },
    { words: ['Is', 'there', 'a', 'museum'], question: 'Yes, there is.' },
  ],
  // U8: Can a ___ ___? — Yes, it can. / No, it can't. (Same as bank 1.)
  8: [
    { words: ['Can', 'a', 'duck', 'swim'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'horse', 'run'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'pig', 'fly'], question: "No, it can't." },
    { words: ['Can', 'a', 'sheep', 'jump'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'duck', 'climb'], question: "No, it can't." },
    { words: ['Can', 'a', 'goat', 'climb'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'bird', 'sing'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'donkey', 'walk'], question: 'Yes, it can.' },
    { words: ['Can', 'a', 'cow', 'eat'], question: 'Yes, it can.' },
  ],
  // U9: Are these your ___? — Yes, they are.
  9: [
    { words: ['Are', 'these', 'your', 'shoes'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'pants'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'socks'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'gloves'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'boots'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'sunglasses'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'jeans'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'skirts'], question: 'Yes, they are.' },
    { words: ['Are', 'these', 'your', 'caps'], question: 'Yes, they are.' },
  ],
  // U10: Do you like ___? — Yes, I do. / No, I don't. (Same as bank 1.)
  10: [
    { words: ['Do', 'you', 'like', 'apples'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'milk'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'fish'], question: "No, I don't." },
    { words: ['Do', 'you', 'like', 'eggs'], question: "No, I don't." },
    { words: ['Do', 'you', 'like', 'bread'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'juice'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'cake'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'cheese'], question: 'Yes, I do.' },
    { words: ['Do', 'you', 'like', 'soup'], question: "No, I don't." },
  ],
  // U11: Are there any ___? — Yes, there are. / No, there aren't.
  // No sharks on this beach (bank 1 agrees); masks and flippers answer no
  // too (bank 1 negates them in E4 PR b); islands answers yes (bank 1 never
  // negates it). The other blanks (turtles, sandcastles, buckets, coconuts,
  // starfish) are items bank 1 never negates, so they answer yes.
  11: [
    { words: ['Are', 'there', 'any', 'turtles'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'sandcastles'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'buckets'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'coconuts'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'starfish'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'sharks'], question: "No, there aren't." },
    { words: ['Are', 'there', 'any', 'masks'], question: "No, there aren't." },
    { words: ['Are', 'there', 'any', 'islands'], question: 'Yes, there are.' },
    { words: ['Are', 'there', 'any', 'flippers'], question: "No, there aren't." },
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
    { words: ['Can', 'you', 'climb'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'walk'], question: 'Yes, I can.' },
    { words: ['Can', 'you', 'talk'], question: 'Yes, I can.' },
  ],
};
