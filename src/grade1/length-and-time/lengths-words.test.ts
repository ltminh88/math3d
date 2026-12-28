// Every word of stages 26 and 27, written out by hand from the agreed table: stage names,
// guides, thing names in each place they stand, buttons, questions and hints, both languages,
// and which hint pair goes with each question form. A swapped hint or a renamed button is red.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { renderGrade1Prompt } from '../grade1-words';
import { lengthsWords } from './lengths-strings';
import { longerShorter } from './longer-shorter';
import { measureInCentimetres } from './measure-in-centimetres';

const WORDS: Readonly<Record<'vi' | 'en', Readonly<Record<string, string>>>> = {
  vi: {
    stage26: 'Dài hơn, ngắn hơn',
    guide26: 'Nhìn kỹ xem vật nào dài, vật nào ngắn.',
    lenPencil: 'Bút chì',
    lenCrayon: 'Bút sáp',
    lenEraser: 'Cục tẩy',
    lenLeaf: 'Chiếc lá',
    lenKey: 'Chìa khóa',
    lenComb: 'Chiếc lược',
    lenToothbrush: 'Bàn chải',
    lenRibbon: 'Ruy băng',
    thanLenPencil: 'bút chì',
    thanLenCrayon: 'bút sáp',
    thanLenEraser: 'cục tẩy',
    thanLenLeaf: 'chiếc lá',
    thanLenKey: 'chìa khóa',
    thanLenComb: 'chiếc lược',
    thanLenToothbrush: 'bàn chải',
    thanLenRibbon: 'ruy băng',
    pickLenPencil: 'Bút chì',
    pickLenCrayon: 'Bút sáp',
    pickLenEraser: 'Cục tẩy',
    pickLenLeaf: 'Chiếc lá',
    pickLenKey: 'Chìa khóa',
    pickLenComb: 'Chiếc lược',
    pickLenToothbrush: 'Bàn chải',
    pickLenRibbon: 'Ruy băng',
    pickLenThingLetter: 'X B',
    lenEqual: 'Bằng nhau',
    lenComparePicture: 'Các vật đặt thẳng đầu bên trái',
    sameLonger: 'X nào dài hơn?',
    sameShorter: 'X nào ngắn hơn?',
    thingLonger: 'Vật nào dài hơn?',
    thingShorter: 'Vật nào ngắn hơn?',
    sameLongest: 'X nào dài nhất?',
    sameShortest: 'X nào ngắn nhất?',
    thingLongest: 'Vật nào dài nhất?',
    thingShortest: 'Vật nào ngắn nhất?',
    sameEqualToFirst: 'X nào dài bằng Y A?',
    thingEqualToFirst: 'X dài bằng vật nào?',
    lenLookLeftEnds: 'Nhìn đầu bên trái của mỗi vật nhé.',
    lenPlanRightEnds: 'Đầu trái thẳng hàng rồi. So đầu bên phải của mỗi vật nhé.',
    lenPlanSameRightEnd: 'Đầu trái thẳng hàng rồi. Tìm hai đầu phải ngang nhau nhé.',
    stage27: 'Đo bằng xăng-ti-mét',
    guide27: 'Đọc số trên thước ở đầu bên phải nhé.',
    lenMeasurePicture: 'Vật đặt trên thước kẻ',
    howLongCm: 'X dài mấy xăng-ti-mét?',
    whichThingIsCm: 'Vật nào dài 7 xăng-ti-mét?',
    howMuchLongerCm: 'X dài hơn Y mấy xăng-ti-mét?',
    lenLookRuler: 'Nhìn thước kẻ dưới vật nhé.',
    lenLookRulers: 'Nhìn thước kẻ dưới mỗi vật nhé.',
    lenPlanReadRuler: 'Đầu trái ở vạch 0 rồi. Nhìn đầu phải chạm vạch nào nhé.',
    lenPlanReadBoth: 'Đọc số ở đầu phải của mỗi vật, rồi lấy số lớn trừ số bé nhé.',
  },
  en: {
    stage26: 'Longer and shorter',
    guide26: 'Look carefully: which is long, which is short?',
    lenPencil: 'pencil',
    lenCrayon: 'crayon',
    lenEraser: 'rubber',
    lenLeaf: 'leaf',
    lenKey: 'key',
    lenComb: 'comb',
    lenToothbrush: 'toothbrush',
    lenRibbon: 'ribbon',
    thanLenPencil: 'pencil',
    thanLenCrayon: 'crayon',
    thanLenEraser: 'rubber',
    thanLenLeaf: 'leaf',
    thanLenKey: 'key',
    thanLenComb: 'comb',
    thanLenToothbrush: 'toothbrush',
    thanLenRibbon: 'ribbon',
    pickLenPencil: 'Pencil',
    pickLenCrayon: 'Crayon',
    pickLenEraser: 'Rubber',
    pickLenLeaf: 'Leaf',
    pickLenKey: 'Key',
    pickLenComb: 'Comb',
    pickLenToothbrush: 'Toothbrush',
    pickLenRibbon: 'Ribbon',
    pickLenThingLetter: 'X B',
    lenEqual: 'The same length',
    lenComparePicture: 'Things with their left ends in a line',
    sameLonger: 'Which X is longer?',
    sameShorter: 'Which X is shorter?',
    thingLonger: 'Which thing is longer?',
    thingShorter: 'Which thing is shorter?',
    sameLongest: 'Which X is the longest?',
    sameShortest: 'Which X is the shortest?',
    thingLongest: 'Which thing is the longest?',
    thingShortest: 'Which thing is the shortest?',
    sameEqualToFirst: 'Which X is as long as Y A?',
    thingEqualToFirst: 'Which thing is as long as the X?',
    lenLookLeftEnds: 'Look at the left end of each thing.',
    lenPlanRightEnds: 'The left ends line up. Compare the right ends.',
    lenPlanSameRightEnd: 'The left ends line up. Find two right ends that stop together.',
    stage27: 'Measuring in centimetres',
    guide27: 'Read the ruler at the right end of the thing.',
    lenMeasurePicture: 'A thing lying on a ruler',
    howLongCm: 'How many centimetres long is the X?',
    whichThingIsCm: 'Which thing is 7 centimetres long?',
    howMuchLongerCm: 'How many centimetres longer is the X?',
    lenLookRuler: 'Look at the ruler under the thing.',
    lenLookRulers: 'Look at the ruler under each thing.',
    lenPlanReadRuler: 'The left end is at 0. See which mark the right end touches.',
    lenPlanReadBoth: 'Read the number at the right end of each thing, then subtract.',
  },
};

afterEach(() => setLanguage('vi'));

describe('the words of the length stages', () => {
  it('stands every question, hint, name and button as agreed, both languages', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      expect([...lengthsWords.keys].sort(), language).toEqual(Object.keys(WORDS[language]).sort());
      for (const [key, words] of Object.entries(WORDS[language]))
        expect(
          lengthsWords.text(key, { thing: 'X', other: 'Y', n: 7, letter: 'B' }),
          `${language} ${key}`,
        ).toBe(words);
    }
  });

  it('gives each question form its own hint pair, both languages', () => {
    const items = [1, 2, 3].flatMap((tier) =>
      Array.from({ length: 600 }, (_, i) => i + 1).flatMap((seed) => [
        longerShorter(mulberry32(seed), tier as 1 | 2 | 3),
        measureInCentimetres(mulberry32(seed), tier as 1 | 2 | 3),
      ]),
    );
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      const w = WORDS[language];
      const want = (key: string): readonly string[] => {
        if (key.endsWith('EqualToFirst'))
          return [w.lenLookLeftEnds as string, w.lenPlanSameRightEnd as string];
        if (key === 'howLongCm') return [w.lenLookRuler as string, w.lenPlanReadRuler as string];
        if (key === 'whichThingIsCm')
          return [w.lenLookRulers as string, w.lenPlanReadRuler as string];
        if (key === 'howMuchLongerCm')
          return [w.lenLookRulers as string, w.lenPlanReadBoth as string];
        return [w.lenLookLeftEnds as string, w.lenPlanRightEnds as string];
      };
      const forms = new Set<string>();
      for (const item of items) {
        forms.add(item.story.key);
        expect(
          item.hints.flat().map((hint) => renderGrade1Prompt(hint)),
          `${language} ${item.story.key}`,
        ).toEqual(want(item.story.key));
      }
      expect([...forms].sort()).toEqual(
        [
          'howLongCm',
          'howMuchLongerCm',
          'sameEqualToFirst',
          'sameLonger',
          'sameLongest',
          'sameShorter',
          'sameShortest',
          'thingEqualToFirst',
          'thingLonger',
          'thingLongest',
          'thingShorter',
          'thingShortest',
          'whichThingIsCm',
        ].sort(),
      );
    }
  });
});
