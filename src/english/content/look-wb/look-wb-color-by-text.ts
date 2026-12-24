// Color-by-text scenes for the LOOK workbook (self-written, American English): one short
// sentence naming a pictured thing and a Starter color. `minStage` is the first workbook stage
// that has taught every LOOK word the scene shows, distractors included; the object is the word
// a lesson mostly drills (its own unit's thing). In lessons whose unit teaches a thing a child
// would color, color-by-text takes the sentence-match round (COLOR_BY_TEXT_UNITS in
// look-wb-kind-support.ts); other lessons keep it. The three colors and
// the three objects are all clearly unlike, so only the named pair is right.

/** Color-by-text needs stage 2: the Starter teaches the colors but no thing to color. */
export const COLOR_BY_TEXT_FIRST_STAGE = 2;

export interface ColorByTextScene {
  readonly minStage: number;
  readonly object: string;
  readonly objectDistractors: readonly [string, string];
  readonly color: string;
  readonly colorDistractors: readonly [string, string];
}

export const colorByTextSentence = (scene: ColorByTextScene): string =>
  `The ${scene.object} is ${scene.color}.`;

const s = (
  minStage: number,
  object: string,
  objectDistractors: string,
  color: string,
  colorDistractors: string,
): ColorByTextScene => ({
  minStage,
  object,
  objectDistractors: objectDistractors.split(',') as [string, string],
  color,
  colorDistractors: colorDistractors.split(',') as [string, string],
});

export const COLOR_BY_TEXT_SCENES: readonly ColorByTextScene[] = [
  s(2, 'pen', 'book,bag', 'red', 'blue,green'),
  s(2, 'bag', 'pen,desk', 'blue', 'red,yellow'),
  s(2, 'book', 'ruler,bag', 'green', 'orange,pink'),
  s(2, 'crayon', 'desk,notebook', 'orange', 'purple,brown'),
  s(2, 'desk', 'bag,poster', 'brown', 'black,white'),
  s(2, 'ruler', 'eraser,glue', 'yellow', 'green,blue'),
  s(3, 'ball', 'doll,robot', 'red', 'blue,yellow'),
  s(3, 'kite', 'car,train', 'green', 'pink,orange'),
  s(3, 'doll', 'teddy bear,balloon', 'pink', 'purple,red'),
  s(3, 'robot', 'drum,guitar', 'blue', 'black,green'),
  s(3, 'car', 'bike,plane', 'yellow', 'red,blue'),
  s(3, 'teddy bear', 'doll,blocks', 'brown', 'pink,white'),
  s(8, 'eye', 'nose,mouth', 'blue', 'brown,green'),
  s(8, 'hair', 'ear,tooth', 'brown', 'black,yellow'),
  s(8, 'nose', 'eye,mouth', 'red', 'pink,orange'),
  s(8, 'mouth', 'nose,ear', 'pink', 'red,purple'),
  s(8, 'tooth', 'hair,eye', 'white', 'yellow,blue'),
  s(8, 'ear', 'nose,mouth', 'yellow', 'red,white'),
  s(8, 'finger', 'ear,leg', 'brown', 'pink,white'),
  s(8, 'leg', 'arm,foot', 'blue', 'green,pink'),
  s(9, 'chair', 'table,bed', 'brown', 'red,green'),
  s(9, 'bed', 'lamp,door', 'pink', 'blue,white'),
  s(9, 'lamp', 'clock,mirror', 'yellow', 'orange,purple'),
  s(9, 'door', 'window,chair', 'green', 'brown,blue'),
  s(9, 'table', 'bed,cabinet', 'white', 'black,pink'),
  s(9, 'clock', 'lamp,TV', 'black', 'red,yellow'),
  s(9, 'mirror', 'window,clock', 'blue', 'green,pink'),
  s(9, 'window', 'door,mirror', 'white', 'black,blue'),
  s(12, 'cat', 'dog,rabbit', 'orange', 'black,white'),
  s(12, 'dog', 'cat,frog', 'brown', 'white,black'),
  s(12, 'frog', 'duck,bee', 'green', 'yellow,blue'),
  s(12, 'bee', 'butterfly,bird', 'yellow', 'black,orange'),
  s(12, 'butterfly', 'bee,mouse', 'blue', 'purple,pink'),
  s(12, 'rabbit', 'cat,mouse', 'white', 'brown,pink'),
  s(12, 'cow', 'pig,horse', 'black', 'white,brown'),
  s(14, 'hat', 'coat,scarf', 'red', 'blue,green'),
  s(14, 'dress', 'coat,umbrella', 'blue', 'pink,purple'),
  s(14, 'shirt', 'dress,watch', 'green', 'yellow,red'),
  s(14, 'coat', 'hat,gloves', 'purple', 'brown,black'),
  s(14, 'umbrella', 'hat,scarf', 'yellow', 'orange,green'),
  s(14, 'scarf', 'gloves,watch', 'pink', 'red,blue'),
  s(15, 'apple', 'banana,lemon', 'red', 'green,yellow'),
  s(15, 'banana', 'apple,cake', 'yellow', 'green,brown'),
  s(15, 'cheese', 'pizza,egg', 'yellow', 'orange,white'),
  s(15, 'cake', 'pizza,cheese', 'pink', 'white,brown'),
  s(15, 'egg', 'fish,rice', 'white', 'yellow,brown'),
  s(15, 'tomato', 'potato,cheese', 'red', 'orange,green'),
  s(15, 'lemon', 'banana,apple', 'yellow', 'green,orange'),
  s(15, 'potato', 'tomato,egg', 'brown', 'yellow,white'),
  s(17, 'boat', 'shell,crab', 'blue', 'red,white'),
  s(17, 'shell', 'starfish,bucket', 'pink', 'white,orange'),
  s(17, 'crab', 'turtle,shell', 'red', 'orange,brown'),
  s(17, 'bucket', 'boat,sandcastle', 'yellow', 'blue,green'),
  s(17, 'starfish', 'shell,coconut', 'orange', 'pink,yellow'),
  s(17, 'beach ball', 'shell,boat', 'red', 'blue,yellow'),
];
