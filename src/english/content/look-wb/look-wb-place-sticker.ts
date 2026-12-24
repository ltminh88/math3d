// Place-sticker scenes for the LOOK workbook (self-written, American English): one short command
// to put a pictured sticker in a pictured place. `minStage` is the first workbook stage that has
// taught every LOOK word the scene shows, distractors included; `focus` is the word a lesson
// mostly drills (its own unit's word, except the last lesson's activity phrases, which review
// earlier things). The three stickers and the three places are all clearly unlike, so only the
// commanded pair is right.

/** Place-sticker needs stage 2: the Starter teaches no pictured thing to put anywhere. */
export const PLACE_STICKER_FIRST_STAGE = 2;

export type PlaceStickerRelation = 'in' | 'on' | 'under' | 'next to';

export interface PlaceStickerPlace {
  readonly relation: PlaceStickerRelation;
  /** The LOOK word whose picture marks the place. */
  readonly anchor: string;
}

export interface PlaceStickerScene {
  readonly minStage: number;
  readonly focus: string;
  readonly sticker: string;
  readonly stickerDistractors: readonly [string, string];
  readonly place: PlaceStickerPlace;
  readonly placeDistractors: readonly [PlaceStickerPlace, PlaceStickerPlace];
}

/** Family names take no article: "next to Mom", never "next to the mom". */
const NO_ARTICLE: Readonly<Record<string, string>> = { mom: 'Mom' };

export const placeStickerPhrase = (place: PlaceStickerPlace): string =>
  `${place.relation} ${NO_ARTICLE[place.anchor] ?? `the ${place.anchor}`}`;

export const placeStickerInstruction = (scene: PlaceStickerScene): string =>
  `Put the ${scene.sticker} ${placeStickerPhrase(scene.place)}.`;

/** `relation:anchor` pairs, comma-joined: the answer place first, then its two distractors. */
const places = (spec: string): [PlaceStickerPlace, PlaceStickerPlace, PlaceStickerPlace] =>
  spec.split(',').map((part) => {
    const [relation, anchor] = part.split(':') as [PlaceStickerRelation, string];
    return { relation, anchor };
  }) as [PlaceStickerPlace, PlaceStickerPlace, PlaceStickerPlace];

const s = (
  minStage: number,
  focus: string,
  sticker: string,
  stickerDistractors: string,
  placeSpec: string,
): PlaceStickerScene => {
  const [place, ...placeDistractors] = places(placeSpec);
  return {
    minStage,
    focus,
    sticker,
    stickerDistractors: stickerDistractors.split(',') as [string, string],
    place,
    placeDistractors: placeDistractors as [PlaceStickerPlace, PlaceStickerPlace],
  };
};

export const PLACE_STICKER_SCENES: readonly PlaceStickerScene[] = [
  s(2, 'pen', 'pen', 'ruler,eraser', 'on:desk,under:bag,next to:book'),
  s(2, 'book', 'book', 'paper,scissors', 'in:bag,on:desk,next to:pencil case'),
  s(2, 'ruler', 'ruler', 'pen,eraser', 'next to:notebook,on:desk,in:bag'),
  s(2, 'crayon', 'crayon', 'scissors,sharpener', 'in:pencil case,on:desk,under:book'),
  s(2, 'eraser', 'eraser', 'ruler,notebook', 'under:desk,in:bag,on:book'),
  s(2, 'lunchbox', 'lunchbox', 'book,paper', 'next to:bag,on:desk,next to:board'),
  s(3, 'ball', 'ball', 'doll,robot', 'under:desk,on:bag,next to:book'),
  s(3, 'teddy bear', 'teddy bear', 'kite,car', 'on:desk,in:bag,next to:book'),
  s(3, 'robot', 'robot', 'train,drum', 'next to:bag,on:desk,next to:book'),
  s(3, 'kite', 'kite', 'balloon,plane', 'next to:bag,under:desk,next to:notebook'),
  s(5, 'teacher', 'book', 'pen,ball', 'next to:teacher,on:desk,under:bag'),
  s(5, 'doctor', 'robot', 'doll,train', 'next to:doctor,in:bag,on:desk'),
  s(5, 'farmer', 'ball', 'kite,book', 'next to:farmer,under:desk,in:bag'),
  s(5, 'dinosaur', 'dinosaur', 'robot,doll', 'next to:museum,in:bag,on:desk'),
  s(6, 'mom', 'book', 'pen,ball', 'next to:mom,on:desk,under:bag'),
  s(6, 'baby', 'teddy bear', 'robot,doll', 'next to:baby,in:bag,on:desk'),
  s(8, 'foot', 'ball', 'doll,book', 'next to:foot,on:desk,in:bag'),
  s(8, 'hand', 'crayon', 'ruler,eraser', 'next to:hand,in:pencil case,on:desk'),
  s(8, 'eye', 'eye', 'ear,mouth', 'on:desk,next to:book,in:bag'),
  s(9, 'table', 'ball', 'doll,robot', 'under:table,on:chair,next to:bed'),
  s(9, 'chair', 'book', 'paper,pen', 'on:chair,under:table,next to:door'),
  s(9, 'bed', 'teddy bear', 'kite,car', 'on:bed,under:table,next to:chair'),
  s(9, 'cabinet', 'robot', 'train,drum', 'in:cabinet,on:table,under:bed'),
  s(9, 'door', 'bag', 'book,ball', 'next to:door,on:chair,under:table'),
  s(11, 'library', 'book', 'pen,ball', 'next to:library,on:desk,in:bag'),
  s(11, 'playground', 'ball', 'doll,robot', 'next to:playground,under:table,in:bag'),
  s(11, 'school', 'bike', 'car,train', 'next to:school,next to:library,next to:door'),
  s(11, 'park', 'ball', 'doll,robot', 'next to:park,on:desk,in:bag'),
  s(11, 'shop', 'kite', 'car,train', 'next to:shop,next to:library,next to:door'),
  s(11, 'bridge', 'train', 'car,plane', 'next to:bridge,next to:school,next to:park'),
  s(12, 'cat', 'cat', 'dog,rabbit', 'under:table,on:chair,next to:bed'),
  s(12, 'dog', 'dog', 'cat,frog', 'next to:chair,under:table,on:bed'),
  s(12, 'duck', 'duck', 'frog,bee', 'in:bath,next to:bed,under:table'),
  s(12, 'butterfly', 'butterfly', 'bee,bird', 'next to:window,on:table,next to:door'),
  s(14, 'hat', 'hat', 'coat,scarf', 'on:chair,under:table,next to:bed'),
  s(14, 'umbrella', 'umbrella', 'hat,gloves', 'next to:door,on:chair,under:table'),
  s(14, 'shoes', 'shoes', 'boots,socks', 'under:bed,next to:chair,next to:door'),
  s(15, 'apple', 'apple', 'banana,cake', 'on:table,in:bag,next to:chair'),
  s(15, 'banana', 'banana', 'apple,lemon', 'in:bag,on:table,under:chair'),
  s(15, 'cake', 'cake', 'pizza,cheese', 'in:lunchbox,on:table,next to:bag'),
  s(15, 'bread', 'bread', 'cake,banana', 'in:bag,on:table,next to:chair'),
  s(15, 'milk', 'milk', 'juice,water', 'on:table,in:bag,next to:chair'),
  s(15, 'egg', 'egg', 'apple,lemon', 'in:lunchbox,on:table,next to:bag'),
  s(17, 'shell', 'shell', 'crab,coconut', 'in:bucket,on:table,next to:boat'),
  s(17, 'beach ball', 'beach ball', 'shell,crab', 'next to:boat,in:bucket,on:chair'),
  s(17, 'crab', 'crab', 'shell,turtle', 'on:island,in:bucket,next to:boat'),
  s(18, 'kite', 'kite', 'ball,robot', 'next to:bike,on:table,next to:door'),
  s(18, 'cake', 'cake', 'apple,banana', 'on:table,in:lunchbox,next to:chair'),
  s(18, 'book', 'book', 'pen,ball', 'next to:door,on:chair,under:table'),
];
