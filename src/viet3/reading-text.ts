// A text to read and what may be asked about it: the stages that open each block. A run takes two
// texts and asks four questions about each, with the text in sight all the while.

export interface ReadingQuestion {
  readonly ask: string;
  readonly right: string;
  /** Slips of a child that read in a hurry: as long as the right answer, and clearly wrong. */
  readonly wrong: readonly [string, string];
  /** The two or three sentences that tell it, counted from 1: the second hint marks them. */
  readonly told: readonly [first: number, last: number];
}

type ThreeQuestions = readonly [ReadingQuestion, ReadingQuestion, ReadingQuestion];

export interface ReadingText {
  readonly title: string;
  /** Printed as in a book: paragraphs of whole sentences. */
  readonly paragraphs: readonly (readonly string[])[];
  /** A detail or a person: it stands in the text. */
  readonly plain: ThreeQuestions;
  /** What came first, or why: the text lets a child work it out. */
  readonly deep: ThreeQuestions;
}

export const sentencesOf = ({ paragraphs }: ReadingText): readonly string[] => paragraphs.flat();

/** How long a text is: Vietnamese counts the syllables, and they stand apart. */
export const syllablesOf = (words: string): number =>
  words.split(/\s+/).filter((part) => /\p{L}|\d/u.test(part)).length;
