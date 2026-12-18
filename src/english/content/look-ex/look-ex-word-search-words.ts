// Word-search boards for the two extra-book stages whose unit has no workbook review board to
// borrow: the Starter section (colours and numbers, each with its own picture) and the U8
// section (the town and animal words its two units teach). Other extra-book word-search stages
// reuse the workbook review board of their unit pair through the stage table's content stage.

export interface LookExWordSearchBoard {
  readonly size: 6 | 7;
  readonly words: readonly string[];
}

export const LOOK_EX_WORD_SEARCH: Readonly<Record<number, LookExWordSearchBoard>> = {
  2: {
    size: 6,
    words: [
      'red',
      'blue',
      'green',
      'pink',
      'black',
      'white',
      'brown',
      'one',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
      'ten',
    ],
  },
  36: {
    size: 7,
    words: [
      'school',
      'shop',
      'bank',
      'cow',
      'pig',
      'duck',
      'horse',
      'sheep',
      'goat',
      'dog',
      'frog',
      'bee',
      'cat',
      'mouse',
      'rabbit',
      'bird',
    ],
  },
};
