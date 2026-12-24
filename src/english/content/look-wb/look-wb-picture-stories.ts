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
  story(8, [
    { word: 'hand', line: 'I wash my hands today.' },
    { word: 'lunchbox', line: 'I open my big lunchbox.' },
    { word: 'mouth', line: 'I open my small mouth.' },
  ]),
  story(8, [
    { word: 'eye', line: 'I open my eyes in the morning.' },
    { word: 'hand', line: 'We wash our hands at home.' },
    { word: 'teacher', line: 'I say hello to my new teacher.' },
  ]),
  story(8, [
    { word: 'hair', line: 'I wash my hair at home.' },
    { word: 'face', line: 'I wash my face at home.' },
    { word: 'good night', line: 'I say good night to Dad.' },
  ]),
  story(9, [
    { word: 'garden', line: 'I play in the garden.' },
    { word: 'bath', line: 'I take a bath.' },
    { word: 'bed', line: 'I go to bed.' },
  ]),
  story(9, [
    { word: 'kitchen', line: 'We help in the kitchen.' },
    { word: 'table', line: 'We sit at the table.' },
    { word: 'bath', line: 'I take a bath at home.' },
  ]),
  story(9, [
    { word: 'bed', line: 'I make my small bed.' },
    { word: 'bathroom', line: 'I wash my face in the bathroom.' },
    { word: 'garden', line: 'I play in the garden at home.' },
  ]),
  story(9, [
    { word: 'house', line: 'We go to our house.' },
    { word: 'door', line: 'I open the big door.' },
    { word: 'chair', line: 'I sit on a small chair.' },
  ]),
  story(11, [
    { word: 'bus stop', line: 'We wait at the bus stop today.' },
    { word: 'school', line: 'We go to a big school.' },
    { word: 'teacher', line: 'I say hello to my teacher today.' },
  ]),
  story(11, [
    { word: 'park', line: 'I play at the park.' },
    { word: 'restaurant', line: 'We go to a small restaurant.' },
    { word: 'house', line: 'We go home today.' },
  ]),
  story(11, [
    { word: 'bag', line: 'I take my big bag.' },
    { word: 'swimming pool', line: 'We go to the swimming pool.' },
    { word: 'bed', line: 'I go to bed at home.' },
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
  story(15, [
    { word: 'hand', line: 'I wash my small hands.' },
    { word: 'bread', line: 'I eat warm bread.' },
    { word: 'school', line: 'I go to my big school.' },
  ]),
  story(15, [
    { word: 'market', line: 'We go to the big market.' },
    { word: 'salad', line: 'We make a big salad.' },
    { word: 'lunch', line: 'We eat our lunch.' },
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
