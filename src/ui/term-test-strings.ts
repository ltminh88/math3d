import { defineStrings } from '../i18n/i18n';

/** Term practice-test strings: vi is the source, written for kids aged 7-9.
 * Area names are keyed by the slot tables' area codes through
 * termTestAreaName below. */
export const tt = defineStrings('term-test', {
  vi: {
    title: 'Thi thử cuối học kì 1',
    rulesLine: '10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý',
    questionOf: 'Câu {n}/{total}',
    scoreLine: 'Điểm của bạn: {score}/{total}',
    praiseAll: 'Giỏi quá! Bạn làm đúng ngay cả mười câu.',
    praiseHigh: 'Giỏi lắm! Bạn gần như đúng hết rồi.',
    praiseMid: 'Tốt lắm! Bạn đã làm được nhiều câu khó.',
    praiseLow: 'Bạn đã cố gắng làm hết đề, giỏi lắm!',
    praiseZero:
      'Bạn đã làm hết đề rồi, đó là điều quan trọng nhất. Mình ôn lại rồi thử đề khác nhé!',
    areaRight: 'Đúng',
    areaReview: 'Ôn lại',
    areaState: '{area}: {state}',
    reviewButton: 'Ôn lại: {area} ({kind} {n})',
    lessonWord: 'Bài',
    stageWord: 'Chặng',
    again: 'Làm đề khác',
    close: 'Đóng',
    areaNumbers1000: 'Số đến 1 000',
    areaAddSub1000: 'Cộng, trừ trong 1 000',
    areaTables: 'Bảng nhân, bảng chia',
    areaUnitFractions: 'Một phần mấy',
    areaGeometry: 'Hình học',
    areaMulDiv100: 'Nhân, chia trong 100',
    areaMeasurement: 'Đo lường',
    areaMulDiv1000: 'Nhân, chia trong 1 000',
    areaExpressions: 'Biểu thức, gấp mấy lần',
    areaTwoStep: 'Bài toán hai bước',
    areaCounting: 'Đếm',
    areaMoreLess: 'Nhiều hơn, ít hơn, dấu',
    areaPartsAndSequence: 'Mấy và mấy, dãy số',
    areaAdd10: 'Gộp lại, cộng trong 10',
    areaTake10: 'Bớt đi, trừ trong 10',
    areaCompareSums: 'So sánh, nối phép tính',
    areaFlatShapes: 'Hình phẳng',
    areaSolidsAndPlaces: 'Khối và vị trí',
    areaPictureStories: 'Bài toán bằng tranh',
    areaChallenge: 'Thử thách',
  },
  en: {
    title: 'Term 1 practice test',
    rulesLine: '10 questions · 1 point for right first time · no hints',
    questionOf: 'Question {n}/{total}',
    scoreLine: 'Your score: {score}/{total}',
    praiseAll: 'Brilliant! You got all ten right first time.',
    praiseHigh: 'Great work! You nearly got them all.',
    praiseMid: 'Well done! You solved lots of hard questions.',
    praiseLow: 'You finished the whole test, well done!',
    praiseZero:
      'You finished the whole test, and that matters most. Let us review, then try another one!',
    areaRight: 'Right',
    areaReview: 'Review again',
    areaState: '{area}: {state}',
    reviewButton: 'Review: {area} ({kind} {n})',
    lessonWord: 'Lesson',
    stageWord: 'Stage',
    again: 'Another test',
    close: 'Close',
    areaNumbers1000: 'Numbers to 1 000',
    areaAddSub1000: 'Add and subtract within 1 000',
    areaTables: 'Multiplication and division tables',
    areaUnitFractions: 'Unit fractions',
    areaGeometry: 'Geometry',
    areaMulDiv100: 'Multiply and divide within 100',
    areaMeasurement: 'Measuring',
    areaMulDiv1000: 'Multiply and divide within 1 000',
    areaExpressions: 'Expressions, times as many',
    areaTwoStep: 'Two-step word problems',
    areaCounting: 'Counting',
    areaMoreLess: 'More, fewer and signs',
    areaPartsAndSequence: 'Parts of a number, sequences',
    areaAdd10: 'Put together, add within 10',
    areaTake10: 'Take away, subtract within 10',
    areaCompareSums: 'Comparing and matching sums',
    areaFlatShapes: 'Flat shapes',
    areaSolidsAndPlaces: 'Solids and places',
    areaPictureStories: 'Picture problems',
    areaChallenge: 'Challenge',
  },
});

type AreaKey = Parameters<typeof tt>[0];

/** Slot-table area code -> string key, both grades in slot order. */
const AREA_KEYS: Readonly<Record<string, AreaKey>> = {
  'numbers-1000': 'areaNumbers1000',
  'add-sub-1000': 'areaAddSub1000',
  tables: 'areaTables',
  'unit-fractions': 'areaUnitFractions',
  geometry: 'areaGeometry',
  'mul-div-100': 'areaMulDiv100',
  measurement: 'areaMeasurement',
  'mul-div-1000': 'areaMulDiv1000',
  expressions: 'areaExpressions',
  'two-step': 'areaTwoStep',
  counting: 'areaCounting',
  'more-less': 'areaMoreLess',
  'parts-and-sequence': 'areaPartsAndSequence',
  'add-10': 'areaAdd10',
  'take-10': 'areaTake10',
  'compare-sums': 'areaCompareSums',
  'flat-shapes': 'areaFlatShapes',
  'solids-and-places': 'areaSolidsAndPlaces',
  'picture-stories': 'areaPictureStories',
  challenge: 'areaChallenge',
};

/** The display name of a slot area in the current language. */
export function termTestAreaName(area: string): string {
  const key = AREA_KEYS[area];
  if (key === undefined) throw new Error(`termTestAreaName: unknown area "${area}"`);
  return tt(key);
}
