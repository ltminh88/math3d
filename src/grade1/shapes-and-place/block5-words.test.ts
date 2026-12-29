// Every word of block 5, written out by hand from the story the child hears: swapping left
// with right, a cat with a dog, a triangle hint with a square one, or "on" with "under" must
// turn this red. The expected sentences below are fixed text, never read back from the code.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { renderGrade1Prompt } from '../grade1-words';
import { countShapes } from './count-shapes';
import { pickTheShape } from './pick-the-shape';
import { pickTheSolid } from './pick-the-solid';
import { shapesAndPlaceWords } from './shapes-and-place-strings';
import { solidsAndPlaceWords } from './solids-and-place-strings';
import { whereIsIt } from './where-is-it';

afterEach(() => setLanguage('vi'));

/** Dummy fillings so a sentence with a hole in it can be read whole. */
const filled = (words: string): Record<string, string> =>
  Object.fromEntries([...words.matchAll(/\{(\w+)\}/g)].map((one) => [one[1] as string, 'x']));

const SHAPE_WORDS: Readonly<Record<'vi' | 'en', Readonly<Record<string, string>>>> = {
  vi: {
    stage22: 'Bốn hình phẳng',
    guide22: 'Nhìn từng hình rồi chạm vào hình đúng nhé.',
    stage23: 'Đếm hình',
    guide23: 'Chạm vào đúng hình cần đếm, rồi chọn số nhé.',
    shapeTriangle: 'hình tam giác',
    shapeSquare: 'hình vuông',
    shapeRectangle: 'hình chữ nhật',
    shapeCircle: 'hình tròn',
    pickTriangle: 'Hình tam giác',
    pickSquare: 'Hình vuông',
    pickRectangle: 'Hình chữ nhật',
    pickCircle: 'Hình tròn',
    whichShape: 'Hình nào là {shape}?',
    whatShape: 'Đây là hình gì?',
    objectShape: '{object} có dạng hình gì?',
    howManyShapes: 'Có mấy {shape}?',
    oneFlatShape: 'Một hình phẳng',
    shapePicture: 'Tranh ghép từ các hình phẳng',
    objectPlate: 'Cái đĩa',
    objectCoin: 'Đồng xu',
    objectWheel: 'Bánh xe',
    objectWallClock: 'Đồng hồ treo tường',
    objectBook: 'Quyển sách',
    objectDoor: 'Cánh cửa',
    objectPhone: 'Điện thoại',
    objectBoard: 'Tấm bảng',
    objectEnvelope: 'Phong bì',
    objectHandkerchief: 'Khăn tay',
    objectStickyNote: 'Tờ giấy nhớ',
    objectFloorTile: 'Viên gạch lát nền',
    objectRiceCake: 'Bánh chưng',
    objectFlag: 'Lá cờ trong tranh',
    objectRoof: 'Mái nhà',
    objectRoadSign: 'Biển báo trong tranh',
    objectTent: 'Cái lều',
    lookAtSides: 'Nhìn các cạnh và các góc của từng hình nhé.',
    lookAtThisShape: 'Nhìn các cạnh và các góc của hình này nhé.',
    lookAtOutline: 'Nhìn đường bao quanh vật ấy nhé.',
    lookTouchPieces: 'Tìm từng {shape} rồi chạm vào để đếm nhé.',
    planTriangle: 'Hình cần tìm có đúng ba cạnh thẳng.',
    planSquare: 'Hình cần tìm có bốn cạnh dài bằng nhau.',
    planRectangle: 'Hình cần tìm có hai cạnh dài, hai cạnh ngắn.',
    planCircle: 'Hình cần tìm không có góc, chỉ có một đường cong.',
    planCountSides: 'Đếm cạnh của hình: ba cạnh, bốn cạnh, hay không có cạnh?',
    planOutlineSides: 'Đường bao quanh có mấy cạnh thẳng, hay là một đường cong?',
    planOnlyAsked: 'Chỉ đếm {shape} thôi, hình khác bỏ qua nhé.',
  },
  en: {
    stage22: 'Four flat shapes',
    guide22: 'Look at each shape, then tap the right one.',
    stage23: 'Counting shapes',
    guide23: 'Tap the shapes to count, then pick the number.',
    shapeTriangle: 'triangle',
    shapeSquare: 'square',
    shapeRectangle: 'rectangle',
    shapeCircle: 'circle',
    pickTriangle: 'Triangle',
    pickSquare: 'Square',
    pickRectangle: 'Rectangle',
    pickCircle: 'Circle',
    whichShape: 'Which one is the {shape}?',
    whatShape: 'What shape is this?',
    objectShape: 'What shape is the {object}?',
    howManyShapes: 'How many {shape}s are there?',
    oneFlatShape: 'One flat shape',
    shapePicture: 'A picture built of flat shapes',
    objectPlate: 'plate',
    objectCoin: 'coin',
    objectWheel: 'wheel',
    objectWallClock: 'wall clock',
    objectBook: 'book',
    objectDoor: 'door',
    objectPhone: 'phone',
    objectBoard: 'board',
    objectEnvelope: 'envelope',
    objectHandkerchief: 'handkerchief',
    objectStickyNote: 'sticky note',
    objectFloorTile: 'floor tile',
    objectRiceCake: 'rice cake',
    objectFlag: 'flag in the picture',
    objectRoof: 'roof',
    objectRoadSign: 'road sign in the picture',
    objectTent: 'tent',
    lookAtSides: 'Look at the sides and corners of each shape.',
    lookAtThisShape: 'Look at the sides and corners of this shape.',
    lookAtOutline: 'Look at the outline of the thing.',
    lookTouchPieces: 'Find each {shape} and tap it to count.',
    planTriangle: 'The shape to find has exactly three straight sides.',
    planSquare: 'The shape to find has four sides, all the same length.',
    planRectangle: 'The shape to find has two long sides and two short ones.',
    planCircle: 'The shape to find has no corners, only one curved line.',
    planCountSides: 'Count its sides: three, four, or none at all?',
    planOutlineSides: 'How many straight sides go round it, or is it one curve?',
    planOnlyAsked: 'Count only the {shape}s, and leave the other shapes.',
  },
};
const SOLID_WORDS: Readonly<Record<'vi' | 'en', Readonly<Record<string, string>>>> = {
  vi: {
    stage24: 'Khối lập phương, khối hộp',
    guide24: 'Nhìn thật kỹ hình dạng của từng khối nhé.',
    stage25: 'Vị trí',
    guide25: 'Trái, phải tính theo phía nhìn vào màn hình nhé.',
    solidCube: 'khối lập phương',
    solidBox: 'khối hộp chữ nhật',
    pickCube: 'Khối lập phương',
    pickBox: 'Khối hộp chữ nhật',
    pickBall: 'Khối cầu',
    pickCan: 'Khối trụ',
    pickHat: 'Khối nón',
    whichSolid: 'Khối nào là {solid}?',
    whichThingSolid: 'Vật nào có dạng {solid}?',
    thingSolidForm: '{thing} có dạng khối nào?',
    oneSolidThing: 'Một vật thật',
    solidThingDice: 'Xúc xắc',
    solidThingGift: 'Món quà',
    solidThingCrate: 'Thùng gỗ',
    solidThingIce: 'Viên đá lạnh',
    solidThingToyBlock: 'Đồ chơi gỗ',
    solidThingSugarLump: 'Viên đường',
    solidThingBrick: 'Viên gạch',
    solidThingFridge: 'Tủ lạnh',
    solidThingSuitcase: 'Va li',
    solidThingWardrobe: 'Tủ quần áo',
    solidThingEraser: 'Cục tẩy',
    solidThingPencilBox: 'Hộp bút',
    solidThingMilkCarton: 'Hộp sữa',
    solidThingDictionary: 'Quyển từ điển',
    solidThingBall: 'Quả bóng',
    solidThingMarble: 'Viên bi',
    solidThingOrange: 'Quả cam',
    solidThingCan: 'Lon nước',
    solidThingPaperRoll: 'Cuộn giấy',
    solidThingCandle: 'Cây nến',
    solidThingPartyHat: 'Mũ sinh nhật',
    lookAtFaces: 'Nhìn các mặt và các cạnh của từng khối nhé.',
    lookAtThingFaces: 'Nhìn các mặt và các cạnh của từng vật nhé.',
    lookAtOneThingFaces: 'Nhìn các mặt và các cạnh của vật nhé.',
    planCubeDice: 'Khối cần tìm giống con xúc xắc.',
    planBoxBrick: 'Khối cần tìm giống viên gạch.',
    planCubeThing: 'Vật cần tìm có các mặt đều vuông như nhau.',
    planBoxThing: 'Vật cần tìm có mặt phẳng, cạnh dài cạnh ngắn.',
    planCompareEdges: 'Các cạnh bằng nhau hết, hay có cạnh dài cạnh ngắn?',
    placeCat: 'Con mèo',
    placeDog: 'Con chó',
    placeRabbit: 'Con thỏ',
    placeBird: 'Con chim',
    placeButterfly: 'Con bướm',
    placeBall: 'Quả bóng',
    placeApple: 'Quả táo',
    placeFlowerPot: 'Chậu hoa',
    pickPlaceCat: 'Con mèo',
    pickPlaceDog: 'Con chó',
    pickPlaceRabbit: 'Con thỏ',
    pickPlaceBird: 'Con chim',
    pickPlaceButterfly: 'Con bướm',
    pickPlaceBall: 'Quả bóng',
    pickPlaceApple: 'Quả táo',
    pickPlaceFlowerPot: 'Chậu hoa',
    placeStool: 'cái ghế',
    placeTable: 'cái bàn',
    placeTree: 'cái cây',
    placeCrate: 'cái thùng',
    placeBed: 'cái giường',
    placePerson: 'bạn nhỏ',
    placeLorry: 'xe tải',
    whereSide: '{thing} ở bên trái hay bên phải {mark}?',
    whereAbove: '{thing} ở trên hay ở dưới {mark}?',
    whereFront: '{thing} ở phía trước hay phía sau {mark}?',
    whichAtPlace: '{at} {mark} có gì?',
    whichBetween: 'Ở giữa có gì?',
    atLeft: 'Bên trái',
    atRight: 'Bên phải',
    atOn: 'Trên',
    atUnder: 'Dưới',
    atFront: 'Phía trước',
    atBehind: 'Phía sau',
    pickLeft: 'Bên trái',
    pickRight: 'Bên phải',
    pickOn: 'Ở trên',
    pickUnder: 'Ở dưới',
    pickFront: 'Phía trước',
    pickBehind: 'Phía sau',
    wherePicture: 'Tranh các vật ở các vị trí',
    lookSide: 'Tìm {mark} trước, rồi nhìn sang hai bên nhé.',
    lookAbove: 'Tìm {mark} trước, rồi nhìn lên trên và xuống dưới nhé.',
    lookFront: 'Xem {mark} đang quay về phía nào nhé.',
    lookAtRow: 'Nhìn ba vật đứng thành một hàng nhé.',
    planSide: 'Giơ hai tay ra trước màn hình: tay trái ở bên trái, tay phải ở bên phải.',
    planAbove: 'Ở trên là cao hơn, ở dưới là thấp hơn.',
    planFrontPerson: 'Phía trước là phía mặt nhìn tới, phía sau là phía lưng.',
    planFrontLorry: 'Phía trước là phía đầu xe, phía sau là phía thùng xe.',
    planBetween: 'Ở giữa là vật có một vật ở mỗi bên.',
  },
  en: {
    stage24: 'Cubes and cuboids',
    guide24: 'Look closely at the shape of each solid.',
    stage25: 'Where is it?',
    guide25: 'Left and right are as you look at the screen.',
    solidCube: 'cube',
    solidBox: 'cuboid',
    pickCube: 'Cube',
    pickBox: 'Cuboid',
    pickBall: 'Sphere',
    pickCan: 'Cylinder',
    pickHat: 'Cone',
    whichSolid: 'Which solid is a {solid}?',
    whichThingSolid: 'Which thing is shaped like a {solid}?',
    thingSolidForm: 'What solid is the {thing} shaped like?',
    oneSolidThing: 'One real thing',
    solidThingDice: 'dice',
    solidThingGift: 'present',
    solidThingCrate: 'wooden crate',
    solidThingIce: 'ice block',
    solidThingToyBlock: 'wooden toy',
    solidThingSugarLump: 'sugar lump',
    solidThingBrick: 'brick',
    solidThingFridge: 'fridge',
    solidThingSuitcase: 'suitcase',
    solidThingWardrobe: 'wardrobe',
    solidThingEraser: 'rubber',
    solidThingPencilBox: 'pencil box',
    solidThingMilkCarton: 'milk carton',
    solidThingDictionary: 'dictionary',
    solidThingBall: 'ball',
    solidThingMarble: 'marble',
    solidThingOrange: 'orange',
    solidThingCan: 'drinks can',
    solidThingPaperRoll: 'paper roll',
    solidThingCandle: 'candle',
    solidThingPartyHat: 'party hat',
    lookAtFaces: 'Look at the faces and edges of each solid.',
    lookAtThingFaces: 'Look at the faces and edges of each thing.',
    lookAtOneThingFaces: 'Look at the faces and edges of the thing.',
    planCubeDice: 'The solid to find looks like a dice.',
    planBoxBrick: 'The solid to find looks like a brick.',
    planCubeThing: 'Every face of the thing to find is the same square.',
    planBoxThing: 'It has flat faces, with long edges and short edges.',
    planCompareEdges: 'Are all the edges equal, or are some long and some short?',
    placeCat: 'cat',
    placeDog: 'dog',
    placeRabbit: 'rabbit',
    placeBird: 'bird',
    placeButterfly: 'butterfly',
    placeBall: 'ball',
    placeApple: 'apple',
    placeFlowerPot: 'flower pot',
    pickPlaceCat: 'Cat',
    pickPlaceDog: 'Dog',
    pickPlaceRabbit: 'Rabbit',
    pickPlaceBird: 'Bird',
    pickPlaceButterfly: 'Butterfly',
    pickPlaceBall: 'Ball',
    pickPlaceApple: 'Apple',
    pickPlaceFlowerPot: 'Flower pot',
    placeStool: 'stool',
    placeTable: 'table',
    placeTree: 'tree',
    placeCrate: 'box',
    placeBed: 'bed',
    placePerson: 'child',
    placeLorry: 'lorry',
    whereSide: 'Is the {thing} to the left or right of the {mark}?',
    whereAbove: 'Is the {thing} on or under the {mark}?',
    whereFront: 'Is the {thing} in front of or behind the {mark}?',
    whichAtPlace: 'What is {at} the {mark}?',
    whichBetween: 'What is in the middle?',
    atLeft: 'to the left of',
    atRight: 'to the right of',
    atOn: 'on top of',
    atUnder: 'under',
    atFront: 'in front of',
    atBehind: 'behind',
    pickLeft: 'Left',
    pickRight: 'Right',
    pickOn: 'On top',
    pickUnder: 'Underneath',
    pickFront: 'In front',
    pickBehind: 'Behind',
    wherePicture: 'A picture of things in their places',
    lookSide: 'Find the {mark} first, then look on both sides.',
    lookAbove: 'Find the {mark} first, then look up and down.',
    lookFront: 'See which way the {mark} is facing.',
    lookAtRow: 'Look at the three things in a row.',
    planSide: 'Hold up both hands: the left hand is on the left side.',
    planAbove: 'On is higher up. Under is lower down.',
    planFrontPerson: 'In front is where the face looks. Behind is at the back.',
    planFrontLorry: 'In front is where the cab is. Behind is the back end.',
    planBetween: 'The middle one has something on each side.',
  },
};

describe('every word of the block, both languages', () => {
  it('the flat-shape words are exactly these', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      expect([...shapesAndPlaceWords.keys].sort()).toEqual(Object.keys(SHAPE_WORDS[lang]).sort());
      for (const [key, words] of Object.entries(SHAPE_WORDS[lang]))
        expect(shapesAndPlaceWords.text(key, filled(words)), `${lang} ${key}`).toBe(
          words.replace(/\{\w+\}/g, 'x'),
        );
    }
  });
  it('the solid and place words are exactly these', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      expect([...solidsAndPlaceWords.keys].sort()).toEqual(Object.keys(SOLID_WORDS[lang]).sort());
      for (const [key, words] of Object.entries(SOLID_WORDS[lang]))
        expect(solidsAndPlaceWords.text(key, filled(words)), `${lang} ${key}`).toBe(
          words.replace(/\{\w+\}/g, 'x'),
        );
    }
  });
});

// Names as the story tells them, by the id the data carries.
const SHAPE_NAME = {
  vi: {
    triangle: 'hình tam giác',
    square: 'hình vuông',
    rectangle: 'hình chữ nhật',
    circle: 'hình tròn',
  },
  en: { triangle: 'triangle', square: 'square', rectangle: 'rectangle', circle: 'circle' },
} as const;
const SHAPE_BUTTON = {
  vi: {
    triangle: 'Hình tam giác',
    square: 'Hình vuông',
    rectangle: 'Hình chữ nhật',
    circle: 'Hình tròn',
  },
  en: { triangle: 'Triangle', square: 'Square', rectangle: 'Rectangle', circle: 'Circle' },
} as const;
const SHAPE_PLAN = {
  vi: {
    triangle: 'Hình cần tìm có đúng ba cạnh thẳng.',
    square: 'Hình cần tìm có bốn cạnh dài bằng nhau.',
    rectangle: 'Hình cần tìm có hai cạnh dài, hai cạnh ngắn.',
    circle: 'Hình cần tìm không có góc, chỉ có một đường cong.',
  },
  en: {
    triangle: 'The shape to find has exactly three straight sides.',
    square: 'The shape to find has four sides, all the same length.',
    rectangle: 'The shape to find has two long sides and two short ones.',
    circle: 'The shape to find has no corners, only one curved line.',
  },
} as const;
const SOLID_NAME = {
  vi: {
    cube: 'khối lập phương',
    box: 'khối hộp chữ nhật',
    ball: 'Khối cầu',
    can: 'Khối trụ',
    hat: 'Khối nón',
  },
  en: { cube: 'cube', box: 'cuboid', ball: 'Sphere', can: 'Cylinder', hat: 'Cone' },
} as const;
const SOLID_BUTTON = {
  vi: {
    cube: 'Khối lập phương',
    box: 'Khối hộp chữ nhật',
    ball: 'Khối cầu',
    can: 'Khối trụ',
    hat: 'Khối nón',
  },
  en: { cube: 'Cube', box: 'Cuboid', ball: 'Sphere', can: 'Cylinder', hat: 'Cone' },
} as const;
const SOLID_THING_NAME = {
  vi: {
    dice: 'Xúc xắc',
    gift: 'Món quà',
    crate: 'Thùng gỗ',
    ice: 'Viên đá lạnh',
    'toy-block': 'Đồ chơi gỗ',
    'sugar-lump': 'Viên đường',
    brick: 'Viên gạch',
    fridge: 'Tủ lạnh',
    suitcase: 'Va li',
    wardrobe: 'Tủ quần áo',
    eraser: 'Cục tẩy',
    'pencil-box': 'Hộp bút',
    'milk-carton': 'Hộp sữa',
    dictionary: 'Quyển từ điển',
    ball: 'Quả bóng',
    marble: 'Viên bi',
    orange: 'Quả cam',
    can: 'Lon nước',
    'paper-roll': 'Cuộn giấy',
    candle: 'Cây nến',
    'party-hat': 'Mũ sinh nhật',
  },
  en: {
    dice: 'dice',
    gift: 'present',
    crate: 'wooden crate',
    ice: 'ice block',
    'toy-block': 'wooden toy',
    'sugar-lump': 'sugar lump',
    brick: 'brick',
    fridge: 'fridge',
    suitcase: 'suitcase',
    wardrobe: 'wardrobe',
    eraser: 'rubber',
    'pencil-box': 'pencil box',
    'milk-carton': 'milk carton',
    dictionary: 'dictionary',
    ball: 'ball',
    marble: 'marble',
    orange: 'orange',
    can: 'drinks can',
    'paper-roll': 'paper roll',
    candle: 'candle',
    'party-hat': 'party hat',
  },
} as const;
const THING_NAME = {
  vi: {
    cat: 'Con mèo',
    dog: 'Con chó',
    rabbit: 'Con thỏ',
    bird: 'Con chim',
    butterfly: 'Con bướm',
    ball: 'Quả bóng',
    apple: 'Quả táo',
    'flower-pot': 'Chậu hoa',
  },
  en: {
    cat: 'cat',
    dog: 'dog',
    rabbit: 'rabbit',
    bird: 'bird',
    butterfly: 'butterfly',
    ball: 'ball',
    apple: 'apple',
    'flower-pot': 'flower pot',
  },
} as const;
const MARK_NAME = {
  vi: {
    stool: 'cái ghế',
    table: 'cái bàn',
    tree: 'cái cây',
    crate: 'cái thùng',
    bed: 'cái giường',
    person: 'bạn nhỏ',
    lorry: 'xe tải',
  },
  en: {
    stool: 'stool',
    table: 'table',
    tree: 'tree',
    crate: 'box',
    bed: 'bed',
    person: 'child',
    lorry: 'lorry',
  },
} as const;

const itemsOf = (make: typeof whereIsIt) =>
  ([1, 2, 3] as const).flatMap((tier) =>
    Array.from({ length: 400 }, (_, seed) => make(mulberry32(seed + 1), tier)),
  );
const optionsOf = (item: ReturnType<typeof whereIsIt>) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error('no choice step');
  return step.options;
};
const hintsOf = (item: ReturnType<typeof whereIsIt>) =>
  (item.hints[0] ?? []).map((hint) => renderGrade1Prompt(hint));

describe('the questions say what they ask', () => {
  it('a flat shape question names its shape, its button and its hint agree', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let seen = 0;
      for (const item of itemsOf(pickTheShape)) {
        if (item.story.key !== 'whichShape') continue;
        seen++;
        const right = optionsOf(item).find((one) => one.correct);
        const shape = right?.id as keyof (typeof SHAPE_NAME)['vi'];
        const story = renderGrade1Prompt(item.story);
        expect(story, `${lang} ${shape}`).toContain(SHAPE_NAME[lang][shape]);
        expect(renderGrade1Prompt(right?.label ?? { key: '' })).toBe(SHAPE_BUTTON[lang][shape]);
        expect(hintsOf(item)[1], `${lang} hint for ${shape}`).toBe(SHAPE_PLAN[lang][shape]);
      }
      expect(seen).toBeGreaterThan(100);
    }
  });

  it('a counting question and both its hints name the shape counted', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const item of itemsOf(countShapes)) {
        const asked = item.scene?.kind === 'g1-shape-picture' ? item.scene.asked : '';
        const name = SHAPE_NAME[lang][asked as keyof (typeof SHAPE_NAME)['vi']];
        expect(renderGrade1Prompt(item.story), `${lang} ${asked}`).toContain(name);
        for (const hint of hintsOf(item)) expect(hint, `${lang} ${asked}`).toContain(name);
      }
    }
  });

  it('a solid question names cube or cuboid, and the hint follows the one asked', () => {
    const plan = {
      vi: {
        whichSolid: {
          cube: 'Khối cần tìm giống con xúc xắc.',
          box: 'Khối cần tìm giống viên gạch.',
        },
        whichThingSolid: {
          cube: 'Vật cần tìm có các mặt đều vuông như nhau.',
          box: 'Vật cần tìm có mặt phẳng, cạnh dài cạnh ngắn.',
        },
      },
      en: {
        whichSolid: {
          cube: 'The solid to find looks like a dice.',
          box: 'The solid to find looks like a brick.',
        },
        whichThingSolid: {
          cube: 'Every face of the thing to find is the same square.',
          box: 'It has flat faces, with long edges and short edges.',
        },
      },
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(pickTheSolid)) {
        const story = renderGrade1Prompt(item.story);
        if (item.story.key === 'thingSolidForm') {
          const right = optionsOf(item).find((one) => one.correct);
          const solid = right?.id as 'cube' | 'box';
          expect(renderGrade1Prompt(right?.label ?? { key: '' })).toBe(SOLID_BUTTON[lang][solid]);
          const thing = ((item.numbers ?? '').split('object-')[1] ??
            '') as keyof (typeof SOLID_THING_NAME)['vi'];
          expect(story, `${lang} ${thing}`).toContain(SOLID_THING_NAME[lang][thing]);
          continue;
        }
        const asked = story.includes(SOLID_NAME[lang].cube) ? 'cube' : 'box';
        seen.add(`${item.story.key}:${asked}`);
        expect(story, `${lang} ${item.story.key}`).toContain(SOLID_NAME[lang][asked]);
        const key = item.story.key as keyof (typeof plan)['vi'];
        expect(hintsOf(item)[1], `${lang} ${key} ${asked}`).toBe(plan[lang][key][asked]);
        for (const option of optionsOf(item)) {
          const drawing = option.drawing ?? '';
          if (drawing.startsWith('object-')) {
            const thing = drawing.slice('object-'.length) as keyof (typeof SOLID_THING_NAME)['vi'];
            expect(renderGrade1Prompt(option.label), `${lang} ${thing}`).toBe(
              SOLID_THING_NAME[lang][thing],
            );
          } else {
            const kind = drawing.replace(/-\d+$/, '') as keyof (typeof SOLID_BUTTON)['vi'];
            expect(renderGrade1Prompt(option.label), `${lang} ${drawing}`).toBe(
              SOLID_BUTTON[lang][kind],
            );
          }
        }
      }
      expect(seen.size).toBe(4);
    }
  });

  it('a place question puts left before right, on before under, front before behind', () => {
    const sentence = {
      vi: {
        side: (thing: string, mark: string) => `${thing} ở bên trái hay bên phải ${mark}?`,
        above: (thing: string, mark: string) => `${thing} ở trên hay ở dưới ${mark}?`,
        front: (thing: string, mark: string) => `${thing} ở phía trước hay phía sau ${mark}?`,
      },
      en: {
        side: (thing: string, mark: string) =>
          `Is the ${thing} to the left or right of the ${mark}?`,
        above: (thing: string, mark: string) => `Is the ${thing} on or under the ${mark}?`,
        front: (thing: string, mark: string) =>
          `Is the ${thing} in front of or behind the ${mark}?`,
      },
    } as const;
    const buttons = {
      vi: {
        side: ['Bên trái', 'Bên phải'],
        above: ['Ở trên', 'Ở dưới'],
        front: ['Phía trước', 'Phía sau'],
      },
      en: {
        side: ['Left', 'Right'],
        above: ['On top', 'Underneath'],
        front: ['In front', 'Behind'],
      },
    } as const;
    const plan = {
      vi: {
        side: 'Giơ hai tay ra trước màn hình: tay trái ở bên trái, tay phải ở bên phải.',
        above: 'Ở trên là cao hơn, ở dưới là thấp hơn.',
        person: 'Phía trước là phía mặt nhìn tới, phía sau là phía lưng.',
        lorry: 'Phía trước là phía đầu xe, phía sau là phía thùng xe.',
      },
      en: {
        side: 'Hold up both hands: the left hand is on the left side.',
        above: 'On is higher up. Under is lower down.',
        person: 'In front is where the face looks. Behind is at the back.',
        lorry: 'In front is where the cab is. Behind is the back end.',
      },
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(whereIsIt)) {
        if (item.scene?.kind !== 'g1-where' || item.scene.layout === 'between') continue;
        const { layout, mark } = item.scene;
        seen.add(layout);
        expect(hintsOf(item)[1], `${lang} ${layout} ${mark}`).toBe(
          layout === 'front' ? plan[lang][mark as 'person' | 'lorry'] : plan[lang][layout],
        );
        const options = optionsOf(item);
        if (item.story.key !== 'whichAtPlace') {
          // Asked where a named thing stands: the sentence and the two buttons, in order.
          const thing =
            THING_NAME[lang][
              ((item.numbers ?? '').split(':')[2] ?? '') as keyof (typeof THING_NAME)['vi']
            ];
          expect(renderGrade1Prompt(item.story), `${lang} ${layout}`).toBe(
            sentence[lang][layout](thing, MARK_NAME[lang][mark as keyof (typeof MARK_NAME)['vi']]),
          );
          expect(options.map((one) => renderGrade1Prompt(one.label))).toEqual(
            buttons[lang][layout],
          );
        } else {
          // Asked which thing stands there: the place named in the sentence, and every
          // button names its own thing.
          const at = {
            vi: {
              left: 'Bên trái',
              right: 'Bên phải',
              on: 'Trên',
              under: 'Dưới',
              front: 'Phía trước',
              behind: 'Phía sau',
            },
            en: {
              left: 'to the left of',
              right: 'to the right of',
              on: 'on top of',
              under: 'under',
              front: 'in front of',
              behind: 'behind',
            },
          } as const;
          const place = ((item.numbers ?? '').split(':')[2] ?? '') as keyof (typeof at)['vi'];
          const markName = MARK_NAME[lang][mark as keyof (typeof MARK_NAME)['vi']];
          expect(renderGrade1Prompt(item.story), `${lang} ${place} ${mark}`).toBe(
            lang === 'vi'
              ? `${at.vi[place]} ${markName} có gì?`
              : `What is ${at.en[place]} the ${markName}?`,
          );
          for (const option of options) {
            const name = THING_NAME[lang][option.id as keyof (typeof THING_NAME)['vi']];
            const button = lang === 'en' ? name[0]?.toUpperCase() + name.slice(1) : name;
            expect(renderGrade1Prompt(option.label), `${lang} ${option.id}`).toBe(button);
          }
        }
      }
      expect(seen).toEqual(new Set(['side', 'above', 'front']));
    }
  });
});
