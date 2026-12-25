// Own review sentences (Phase 1B, expansion): fill-pattern templates for the
// vocab-review stages (3B wires them into the stage-skill maps). Grouped by
// template; each group has ≥ 6 distinct blank words, so fill-pattern has 2–4
// options. `how-many` and `i-am` blank the last word, like every other
// pattern bank; `o-clock` blanks the number word in the middle ("It is two
// o'clock") — the fill-pattern generator today only blanks the last word, so
// 3B must support a blank index for that template (or play these as
// order-words, which works today: 4 words, one tile each). Never a book
// sentence, chant or exercise line.

/** Review template → its own sentences, each a list of words in order. */
export const CEC_REVIEW_SENTENCES: Readonly<
  Record<'how-many' | 'o-clock' | 'i-am', readonly (readonly string[])[]>
> = {
  'how-many': [
    ['How', 'many', 'cats'],
    ['How', 'many', 'dogs'],
    ['How', 'many', 'birds'],
    ['How', 'many', 'apples'],
    ['How', 'many', 'ducks'],
    ['How', 'many', 'balls'],
    ['How', 'many', 'frogs'],
    ['How', 'many', 'stars'],
    ['How', 'many', 'books'],
    ['How', 'many', 'cars'],
    ['How', 'many', 'eggs'],
    ['How', 'many', 'hats'],
  ],
  'o-clock': [
    ['It', 'is', 'two', "o'clock"],
    ['It', 'is', 'four', "o'clock"],
    ['It', 'is', 'six', "o'clock"],
    ['It', 'is', 'ten', "o'clock"],
    ['It', 'is', 'three', "o'clock"],
    ['It', 'is', 'eight', "o'clock"],
    ['It', 'is', 'one', "o'clock"],
    ['It', 'is', 'five', "o'clock"],
    ['It', 'is', 'seven', "o'clock"],
    ['It', 'is', 'nine', "o'clock"],
    ['It', 'is', 'eleven', "o'clock"],
    ['It', 'is', 'twelve', "o'clock"],
  ],
  'i-am': [
    ['I', 'am', 'happy'],
    ['I', 'am', 'sad'],
    ['I', 'am', 'tired'],
    ['I', 'am', 'hungry'],
    ['I', 'am', 'six'],
    ['I', 'am', 'quiet'],
    ['I', 'am', 'seven'],
    ['I', 'am', 'eight'],
    ['I', 'am', 'nine'],
    ['I', 'am', 'five'],
    ['I', 'am', 'eleven'],
    ['I', 'am', 'twelve'],
  ],
};
