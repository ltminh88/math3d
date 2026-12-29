// The shape of every real thing, and the first hint of every kind of question in the block,
// written out by hand from the story: a wrong row in the things table, or one question
// borrowing another's first hint, must turn this red. Nothing here is read back from the code.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { renderGrade1Prompt } from '../grade1-words';
import { countShapes } from './count-shapes';
import { pickTheShape } from './pick-the-shape';
import { pickTheSolid } from './pick-the-solid';
import { whereIsIt } from './where-is-it';

afterEach(() => setLanguage('vi'));

/** The flat shape each thing is, as its answer button says it. */
const FLAT_THING_SHAPE = {
  vi: {
    plate: 'Hình tròn',
    coin: 'Hình tròn',
    wheel: 'Hình tròn',
    'wall-clock': 'Hình tròn',
    book: 'Hình chữ nhật',
    door: 'Hình chữ nhật',
    phone: 'Hình chữ nhật',
    board: 'Hình chữ nhật',
    envelope: 'Hình chữ nhật',
    handkerchief: 'Hình vuông',
    'sticky-note': 'Hình vuông',
    'floor-tile': 'Hình vuông',
    'rice-cake': 'Hình vuông',
    flag: 'Hình tam giác',
    roof: 'Hình tam giác',
    'road-sign': 'Hình tam giác',
    tent: 'Hình tam giác',
  },
  en: {
    plate: 'Circle',
    coin: 'Circle',
    wheel: 'Circle',
    'wall-clock': 'Circle',
    book: 'Rectangle',
    door: 'Rectangle',
    phone: 'Rectangle',
    board: 'Rectangle',
    envelope: 'Rectangle',
    handkerchief: 'Square',
    'sticky-note': 'Square',
    'floor-tile': 'Square',
    'rice-cake': 'Square',
    flag: 'Triangle',
    roof: 'Triangle',
    'road-sign': 'Triangle',
    tent: 'Triangle',
  },
} as const;

/** The solid each thing is shaped like, as its answer button says it. */
const SOLID_THING = {
  vi: {
    dice: 'Khối lập phương',
    gift: 'Khối lập phương',
    crate: 'Khối lập phương',
    ice: 'Khối lập phương',
    'toy-block': 'Khối lập phương',
    'sugar-lump': 'Khối lập phương',
    brick: 'Khối hộp chữ nhật',
    fridge: 'Khối hộp chữ nhật',
    suitcase: 'Khối hộp chữ nhật',
    wardrobe: 'Khối hộp chữ nhật',
    eraser: 'Khối hộp chữ nhật',
    'pencil-box': 'Khối hộp chữ nhật',
    'milk-carton': 'Khối hộp chữ nhật',
    dictionary: 'Khối hộp chữ nhật',
    ball: 'Khối cầu',
    marble: 'Khối cầu',
    orange: 'Khối cầu',
    can: 'Khối trụ',
    'paper-roll': 'Khối trụ',
    candle: 'Khối trụ',
    'party-hat': 'Khối nón',
  },
  en: {
    dice: 'Cube',
    gift: 'Cube',
    crate: 'Cube',
    ice: 'Cube',
    'toy-block': 'Cube',
    'sugar-lump': 'Cube',
    brick: 'Cuboid',
    fridge: 'Cuboid',
    suitcase: 'Cuboid',
    wardrobe: 'Cuboid',
    eraser: 'Cuboid',
    'pencil-box': 'Cuboid',
    'milk-carton': 'Cuboid',
    dictionary: 'Cuboid',
    ball: 'Sphere',
    marble: 'Sphere',
    orange: 'Sphere',
    can: 'Cylinder',
    'paper-roll': 'Cylinder',
    candle: 'Cylinder',
    'party-hat': 'Cone',
  },
} as const;

const itemsOf = (make: typeof whereIsIt, seeds = 400) =>
  ([1, 2, 3] as const).flatMap((tier) =>
    Array.from({ length: seeds }, (_, seed) => make(mulberry32(seed + 1), tier)),
  );
const optionsOf = (item: ReturnType<typeof whereIsIt>) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error('no choice step');
  return step.options;
};
const firstHintOf = (item: ReturnType<typeof whereIsIt>) =>
  renderGrade1Prompt((item.hints[0] ?? [])[0] ?? { key: '' });
const rightLabelOf = (item: ReturnType<typeof whereIsIt>) =>
  renderGrade1Prompt(optionsOf(item).find((one) => one.correct)?.label ?? { key: '' });

describe('the shape of a thing, by the hand table', () => {
  it('a flat thing is answered with the shape the table gives it', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(pickTheShape, 1500)) {
        if (item.scene?.kind !== 'g1-shape-object') continue;
        seen.add(item.scene.object);
        const shape =
          FLAT_THING_SHAPE[lang][item.scene.object as keyof (typeof FLAT_THING_SHAPE)['vi']];
        expect(rightLabelOf(item), `${lang} ${item.scene.object}`).toBe(shape);
      }
      expect([...seen].sort(), lang).toEqual(Object.keys(FLAT_THING_SHAPE[lang]).sort());
    }
  });

  it('a solid thing is answered with the solid the table gives it', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const named = new Set<string>();
      const picked = new Set<string>();
      for (const item of itemsOf(pickTheSolid, 1500)) {
        if (item.scene?.kind === 'g1-solid-object') {
          named.add(item.scene.object);
          const solid = SOLID_THING[lang][item.scene.object as keyof (typeof SOLID_THING)['vi']];
          expect(rightLabelOf(item), `${lang} ${item.scene.object}`).toBe(solid);
        }
        if (item.story.key !== 'whichThingSolid') continue;
        // Every thing on the buttons: the right one is shaped like the solid asked for,
        // and no wrong one is.
        const asked = renderGrade1Prompt(item.story).includes(
          lang === 'vi' ? 'khối lập phương' : 'cube',
        )
          ? lang === 'vi'
            ? 'Khối lập phương'
            : 'Cube'
          : lang === 'vi'
            ? 'Khối hộp chữ nhật'
            : 'Cuboid';
        for (const option of optionsOf(item)) {
          const thing = (option.drawing ?? '').replace(/^object-/, '');
          picked.add(thing);
          const solid = SOLID_THING[lang][thing as keyof (typeof SOLID_THING)['vi']];
          expect(option.correct, `${lang} ${thing} asked ${asked}`).toBe(solid === asked);
        }
      }
      expect([...named].sort(), lang).toEqual(
        Object.keys(SOLID_THING[lang])
          .filter(
            (thing) =>
              !['ball', 'marble', 'orange', 'can', 'paper-roll', 'candle', 'party-hat'].includes(
                thing,
              ),
          )
          .sort(),
      );
      expect([...picked].sort(), lang).toEqual(Object.keys(SOLID_THING[lang]).sort());
    }
  });
});

describe('the first hint of every kind of question', () => {
  it('flat shapes and counting open with their own first hint', () => {
    const first = {
      vi: {
        whichShape: 'Nhìn các cạnh và các góc của từng hình nhé.',
        whatShape: 'Nhìn các cạnh và các góc của hình này nhé.',
        objectShape: 'Nhìn đường bao quanh vật ấy nhé.',
      },
      en: {
        whichShape: 'Look at the sides and corners of each shape.',
        whatShape: 'Look at the sides and corners of this shape.',
        objectShape: 'Look at the outline of the thing.',
      },
    } as const;
    const counting = {
      vi: {
        triangle: 'Tìm từng hình tam giác rồi chạm vào để đếm nhé.',
        square: 'Tìm từng hình vuông rồi chạm vào để đếm nhé.',
        rectangle: 'Tìm từng hình chữ nhật rồi chạm vào để đếm nhé.',
        circle: 'Tìm từng hình tròn rồi chạm vào để đếm nhé.',
      },
      en: {
        triangle: 'Find each triangle and tap it to count.',
        square: 'Find each square and tap it to count.',
        rectangle: 'Find each rectangle and tap it to count.',
        circle: 'Find each circle and tap it to count.',
      },
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(pickTheShape)) {
        seen.add(item.story.key);
        expect(firstHintOf(item), `${lang} ${item.story.key}`).toBe(
          first[lang][item.story.key as keyof (typeof first)['vi']],
        );
      }
      expect(seen, lang).toEqual(new Set(Object.keys(first[lang])));
      const counted = new Set<string>();
      for (const item of itemsOf(countShapes)) {
        const asked = item.scene?.kind === 'g1-shape-picture' ? item.scene.asked : '';
        counted.add(asked);
        expect(firstHintOf(item), `${lang} count ${asked}`).toBe(
          counting[lang][asked as keyof (typeof counting)['vi']],
        );
      }
      expect(counted, lang).toEqual(new Set(Object.keys(counting[lang])));
    }
  });

  it('solids open with their own first hint', () => {
    const first = {
      vi: {
        whichSolid: 'Nhìn các mặt và các cạnh của từng khối nhé.',
        whichThingSolid: 'Nhìn các mặt và các cạnh của từng vật nhé.',
        thingSolidForm: 'Nhìn các mặt và các cạnh của vật nhé.',
      },
      en: {
        whichSolid: 'Look at the faces and edges of each solid.',
        whichThingSolid: 'Look at the faces and edges of each thing.',
        thingSolidForm: 'Look at the faces and edges of the thing.',
      },
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(pickTheSolid)) {
        seen.add(item.story.key);
        expect(firstHintOf(item), `${lang} ${item.story.key}`).toBe(
          first[lang][item.story.key as keyof (typeof first)['vi']],
        );
      }
      expect(seen, lang).toEqual(new Set(Object.keys(first[lang])));
    }
  });

  it('places open by finding the mark, or by looking at the row', () => {
    const mark = {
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
    const first = {
      vi: {
        side: (name: string) => `Tìm ${name} trước, rồi nhìn sang hai bên nhé.`,
        above: (name: string) => `Tìm ${name} trước, rồi nhìn lên trên và xuống dưới nhé.`,
        front: (name: string) => `Xem ${name} đang quay về phía nào nhé.`,
        between: (_name: string) => 'Nhìn ba vật đứng thành một hàng nhé.',
      },
      en: {
        side: (name: string) => `Find the ${name} first, then look on both sides.`,
        above: (name: string) => `Find the ${name} first, then look up and down.`,
        front: (name: string) => `See which way the ${name} is facing.`,
        between: (_name: string) => 'Look at the three things in a row.',
      },
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const seen = new Set<string>();
      for (const item of itemsOf(whereIsIt)) {
        if (item.scene?.kind !== 'g1-where') continue;
        const { layout, mark: markId } = item.scene;
        seen.add(layout);
        const name = mark[lang][markId as keyof (typeof mark)['vi']] ?? '';
        expect(firstHintOf(item), `${lang} ${layout} ${markId}`).toBe(first[lang][layout](name));
      }
      expect(seen, lang).toEqual(new Set(['side', 'above', 'front', 'between']));
    }
  });
});
