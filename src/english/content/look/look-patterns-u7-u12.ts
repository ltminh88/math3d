// The Look sentence patterns for units 7–12 (split out of look-patterns.ts
// so each file stays under 200 lines; the rules are in look-patterns.ts).
import type { LookPatternSentence } from './look-patterns';

export const LOOK_PATTERN_SENTENCES_U7_U12: Readonly<
  Record<number, readonly LookPatternSentence[]>
> = {
  // U7: There's a ___ / There are ___s. — What is in the town?
  7: [
    { words: ["There's", 'a', 'school'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'park'], question: 'What is in the town?' },
    { words: ['There', 'are', 'shops'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'hospital'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'bank'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'store'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'library'], question: 'What is in the town?' },
    { words: ['There', 'are', 'museums'], question: 'What is in the town?' },
    { words: ["There's", 'a', 'zoo'], question: 'What is in the town?' },
  ],
  // U8: A ___ can / can't ___. — What can/can't a ___ do?
  8: [
    { words: ['A', 'duck', 'can', 'swim'], question: 'What can a duck do?' },
    { words: ['A', 'horse', 'can', 'run'], question: 'What can a horse do?' },
    { words: ['A', 'pig', "can't", 'fly'], question: "What can't a pig do?" },
    { words: ['A', 'sheep', 'can', 'jump'], question: 'What can a sheep do?' },
    { words: ['A', 'duck', "can't", 'climb'], question: "What can't a duck do?" },
    { words: ['A', 'goat', 'can', 'climb'], question: 'What can a goat do?' },
    { words: ['A', 'bird', 'can', 'sing'], question: 'What can a bird do?' },
    { words: ['A', 'chicken', "can't", 'fly'], question: "What can't a chicken do?" },
    { words: ['A', 'rabbit', 'can', 'jump'], question: 'What can a rabbit do?' },
  ],
  // U9: My ___ is/are ___. — What color is it? / What color are they?
  9: [
    { words: ['My', 'shirt', 'is', 'red'], question: 'What color is it?' },
    { words: ['My', 'dress', 'is', 'blue'], question: 'What color is it?' },
    { words: ['My', 'shoes', 'are', 'pink'], question: 'What color are they?' },
    { words: ['My', 'pants', 'are', 'black'], question: 'What color are they?' },
    { words: ['My', 'hat', 'is', 'yellow'], question: 'What color is it?' },
    { words: ['My', 'coat', 'is', 'green'], question: 'What color is it?' },
    { words: ['My', 'socks', 'are', 'white'], question: 'What color are they?' },
    { words: ['My', 'cap', 'is', 'purple'], question: 'What color is it?' },
    { words: ['My', 'scarf', 'is', 'orange'], question: 'What color is it?' },
  ],
  // U10: I (don't) like ___. — What do you like? / What don't you like?
  10: [
    { words: ['I', 'like', 'apples'], question: 'What do you like?' },
    { words: ['I', 'like', 'milk'], question: 'What do you like?' },
    { words: ['I', "don't", 'like', 'fish'], question: "What don't you like?" },
    { words: ['I', "don't", 'like', 'eggs'], question: "What don't you like?" },
    { words: ['I', 'like', 'bread'], question: 'What do you like?' },
    { words: ['I', 'like', 'juice'], question: 'What do you like?' },
    { words: ['I', 'like', 'grapes'], question: 'What do you like?' },
    { words: ['I', 'like', 'pizza'], question: 'What do you like?' },
    { words: ['I', "don't", 'like', 'soup'], question: "What don't you like?" },
  ],
  // U11: There isn't / aren't ___. — What isn't at the beach?
  11: [
    { words: ['There', "isn't", 'a', 'shark'], question: "What isn't at the beach?" },
    { words: ['There', "aren't", 'any', 'crabs'], question: "What isn't at the beach?" },
    { words: ['There', "isn't", 'a', 'boat'], question: "What isn't at the beach?" },
    { words: ['There', "aren't", 'any', 'shells'], question: "What isn't at the beach?" },
    { words: ['There', "isn't", 'a', 'whale'], question: "What isn't at the beach?" },
    { words: ['There', "aren't", 'any', 'fish'], question: "What isn't at the beach?" },
    { words: ['There', "isn't", 'an', 'octopus'], question: "What isn't at the beach?" },
    { words: ['There', "aren't", 'any', 'flippers'], question: "What isn't at the beach?" },
    { words: ['There', "isn't", 'a', 'mask'], question: "What isn't at the beach?" },
  ],
  // U12: Let's ___! / We're at/in the ___. — What can we do? / Where are we?
  12: [
    { words: ["Let's", 'play', 'soccer'], question: 'What are we doing?' },
    { words: ["Let's", 'ride', 'a', 'bike'], question: 'What can we do?' },
    { words: ["Let's", 'fly', 'a', 'kite'], question: 'What can we do?' },
    { words: ["Let's", 'read', 'a', 'book'], question: 'What can we do?' },
    { words: ["We're", 'at', 'the', 'beach'], question: 'Where are we?' },
    { words: ["We're", 'in', 'the', 'park'], question: 'Where are we?' },
    { words: ["Let's", 'go', 'fishing'], question: 'What can we do?' },
    { words: ["Let's", 'play', 'basketball'], question: 'What can we do?' },
    { words: ["Let's", 'sing', 'a', 'song'], question: 'What can we do?' },
  ],
};
