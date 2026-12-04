// Picture stories for the LOOK workbook's number-the-pictures board (self-written). Each story
// is a real sequence a child knows from the day (socks before shoes, the bath before bed), so the
// order has one answer, and no two of its pictures look alike. Each step names a LOOK word-bank
// word for its picture; every line starts with "I" or "We", so the description form can join two
// steps as "First …, then …". `minStage` is the first workbook stage that has taught every LOOK
// word the story uses (its tests check it against the stage word lists).

export interface PictureStoryStep {
  /** The LOOK word whose picture stands for this step. */
  readonly word: string;
  readonly line: string;
}

export interface PictureStory {
  readonly minStage: number;
  readonly steps: readonly PictureStoryStep[];
}

const story = (minStage: number, steps: readonly PictureStoryStep[]): PictureStory => ({
  minStage,
  steps,
});

export const PICTURE_STORIES: readonly PictureStory[] = [
  story(6, [
    { word: 'good morning', line: 'I say good morning to Mom.' },
    { word: 'bag', line: 'I put my book in my bag.' },
    { word: 'teacher', line: 'I say hello to my teacher.' },
  ]),
  story(9, [
    { word: 'garden', line: 'I play in the garden.' },
    { word: 'bath', line: 'I take a bath.' },
    { word: 'bed', line: 'I go to bed.' },
  ]),
  story(12, [
    { word: 'bag', line: 'I put my book in my bag.' },
    { word: 'bus stop', line: 'I walk to the bus stop.' },
    { word: 'school', line: 'I go to school.' },
    { word: 'teacher', line: 'I say hello to my teacher.' },
  ]),
  story(14, [
    { word: 'socks', line: 'I put on my socks.' },
    { word: 'shoes', line: 'I put on my shoes.' },
    { word: 'park', line: 'I go to the park.' },
  ]),
  story(15, [
    { word: 'good morning', line: 'I say good morning to Mom.' },
    { word: 'bread', line: 'I eat bread.' },
    { word: 'school', line: 'I go to school.' },
  ]),
  story(15, [
    { word: 'restaurant', line: 'We go to a restaurant.' },
    { word: 'pizza', line: 'I eat pizza.' },
    { word: 'house', line: 'We go home.' },
  ]),
  story(17, [
    { word: 'beach', line: 'We go to the beach.' },
    { word: 'fish', line: 'We catch a big fish.' },
    { word: 'lunch', line: 'We eat the fish for lunch.' },
  ]),
  story(18, [
    { word: 'market', line: 'We go to the market.' },
    { word: 'make a cake', line: 'We make a cake.' },
    { word: 'grandma', line: 'We give the cake to Grandma.' },
  ]),
  story(18, [
    { word: 'socks', line: 'I put on my socks.' },
    { word: 'shoes', line: 'I put on my shoes.' },
    { word: 'park', line: 'I go to the park.' },
    { word: 'play soccer', line: 'I play soccer with my friends.' },
  ]),
  story(18, [
    { word: 'garden', line: 'I play in the garden.' },
    { word: 'bath', line: 'I take a bath.' },
    { word: 'read a book', line: 'I read a book in bed.' },
    { word: 'good night', line: 'I say good night to Mom.' },
  ]),
];
