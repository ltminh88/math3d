// Picture stories for the LOOK workbook's number-the-pictures board (self-written). Each story
// is a real sequence a child knows from the day (socks before shoes, the bath before bed), so the
// order has one answer. Each step names a LOOK word-bank word for its picture; every line starts
// with "I" or "We", so the description form can join two steps as "First …, then …".

export interface PictureStoryStep {
  /** The LOOK word whose picture stands for this step. */
  readonly word: string;
  readonly line: string;
}

export const PICTURE_STORIES: readonly (readonly PictureStoryStep[])[] = [
  [
    { word: 'socks', line: 'I put on my socks.' },
    { word: 'shoes', line: 'I put on my shoes.' },
    { word: 'park', line: 'I go to the park.' },
  ],
  [
    { word: 'good morning', line: 'I say good morning to Mom.' },
    { word: 'bread', line: 'I eat bread.' },
    { word: 'school', line: 'I go to school.' },
  ],
  [
    { word: 'garden', line: 'I play in the garden.' },
    { word: 'bath', line: 'I have a bath.' },
    { word: 'bed', line: 'I go to bed.' },
  ],
  [
    { word: 'go fishing', line: 'We go fishing.' },
    { word: 'fish', line: 'We catch a big fish.' },
    { word: 'lunch', line: 'We eat the fish for lunch.' },
  ],
  [
    { word: 'market', line: 'We go to the market.' },
    { word: 'make a cake', line: 'We make a cake.' },
    { word: 'grandma', line: 'We give the cake to Grandma.' },
  ],
  [
    { word: 'restaurant', line: 'We go to a restaurant.' },
    { word: 'pizza', line: 'I eat pizza.' },
    { word: 'house', line: 'We go home.' },
  ],
  [
    { word: 'library', line: 'We go to the library.' },
    { word: 'read a book', line: 'I read a book.' },
    { word: 'house', line: 'We go home.' },
  ],
  [
    { word: 'socks', line: 'I put on my socks.' },
    { word: 'shoes', line: 'I put on my shoes.' },
    { word: 'park', line: 'I go to the park.' },
    { word: 'play soccer', line: 'I play soccer with my friends.' },
  ],
  [
    { word: 'bag', line: 'I put my book in my bag.' },
    { word: 'bus stop', line: 'I walk to the bus stop.' },
    { word: 'school', line: 'I go to school.' },
    { word: 'teacher', line: 'I say hello to my teacher.' },
  ],
  [
    { word: 'garden', line: 'I play in the garden.' },
    { word: 'bath', line: 'I have a bath.' },
    { word: 'read a book', line: 'I read a book in bed.' },
    { word: 'good night', line: 'I say good night to Mom.' },
  ],
  [
    { word: 'go fishing', line: 'We go fishing.' },
    { word: 'fish', line: 'We catch a big fish.' },
    { word: 'kitchen', line: 'We cook the fish in the kitchen.' },
    { word: 'lunch', line: 'We eat the fish for lunch.' },
  ],
];
