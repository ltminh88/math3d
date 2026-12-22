// Texts of measurement items for 7-9 year olds (vi source, KNTT terms; en mirror). Keys not found
// here (numbers with units, unit names, letters) come from geometry-strings.ts.
import {
  renderGeometryPrompt,
  renderPromptWith,
  type Translator,
} from '../geometry/geometry-strings';
import { defineStrings, getLanguage } from '../i18n/i18n';
import { numberToEnglishWords } from '../numbers/number-words-en';
import type { PromptRef } from '../reasoning/reasoning-types';
import { LENGTH_EN, LENGTH_VI, withBlankUnit } from './length-strings';
import { massVolumeFormatStrings } from './mass-volume-format-strings';
import { MEASUREMENT_EXTRA_EN, MEASUREMENT_EXTRA_VI } from './measurement-strings-extra';
import { PERIMETER_AREA_EN, PERIMETER_AREA_VI } from './perimeter-area-strings';

const vi = {
  rulerCm: 'Đặt {item} lên thước kẻ.',
  rulerMm: 'Đặt {item} lên thước kẻ. Mỗi vạch nhỏ là 1 mm.',
  rulerShift: 'Đặt {item} lên thước kẻ. Xem kĩ cả hai đầu.',
  // Phase 5 choose-drawing: one ruler, pick the length from 3–4 options.
  rulerChooseDrawing: 'Đặt {item} lên thước kẻ. Nhìn kĩ cả hai đầu rồi chọn độ dài đúng.',
  askLenChoose: 'Độ dài đúng là:',
  askLenCm: 'Hỏi {item} dài bao nhiêu xăng-ti-mét?',
  askLenMm: 'Hỏi {item} dài bao nhiêu mi-li-mét?',
  cmToMm: 'Đo được: {item} dài {n} cm. Điền số: {n} cm = ? mm',
  mmToCm: 'Đo được: {item} dài {m} mm. Điền số: {m} mm = ? cm',
  askNumber: 'Số cần điền là mấy?',
  compareCmMm: 'Đo được: {x} dài {a} cm, {y} dài {b} mm.',
  askLonger: 'Vật nào dài hơn?',
  sameLength: 'Dài bằng nhau',
  diffCmMm: 'Đo được: {x} dài {a} cm, {y} dài {b} mm.',
  askToMm: 'Đổi: {a} cm = ? mm',
  askDiffMm: 'Hỏi {x} dài hơn {y} bao nhiêu mi-li-mét?',
  balanceRead: 'Cân thăng bằng: một bên là {item}, một bên là các quả cân.',
  askItemG: 'Hỏi {item} nặng bao nhiêu gam?',
  heavier: 'Cân được: {x} nặng {a} g, {y} nặng {b} g.',
  askHeavier: 'Vật nào nặng hơn?',
  sameWeight: 'Nặng bằng nhau',
  askHowMuchHeavier: 'Vật đó nặng hơn vật kia bao nhiêu gam?',
  balanceShare: 'Cân thăng bằng: một bên là {count} {item} như nhau, một bên là các quả cân.',
  askWeightsTotal: 'Các quả cân nặng tất cả bao nhiêu gam?',
  askEachG: 'Mỗi {item} nặng bao nhiêu gam?',
  // R254: "Cân được:" opens the sentence, so the weighed objects sit
  // mid-sentence (lower-case keys); "thứ" not "gói" — the objects are
  // packets of different kinds (see PACKET_OBJECTS).
  gramTotal: 'Cân được: {x} nặng {a} g, {y} nặng {b} g.',
  askGramTotal: 'Cả hai thứ nặng tất cả bao nhiêu gam?',
  askGramTotalSweets: 'Cả hai gói kẹo nặng tất cả bao nhiêu gam?',
  gramTotalLeft:
    'Cân được: một gói kẹo nặng {a} g, một gói kẹo nữa nặng {b} g. Mẹ lấy {c} g kẹo bày ra đĩa mời khách.',
  askGramLeft: 'Còn lại bao nhiêu gam kẹo?',
  jugRead: 'Bình chứa được {capacity} ml nước. Trên bình có {marks} vạch chia đều nhau.',
  jugMarks: 'Bình chứa được {capacity} ml nước. Trên bình có {marks} vạch chia đều nhau.',
  askPerMark: 'Mỗi vạch là bao nhiêu mi-li-lít?',
  askWaterMl: 'Trong bình có bao nhiêu mi-li-lít nước?',
  jugPour: 'Lọ si-rô có {total} ml. Mẹ cho bé uống {cups} thìa, mỗi thìa {per} ml.',
  askPoured: 'Bé đã uống tất cả bao nhiêu mi-li-lít?',
  askLeftMl: 'Trong lọ còn lại bao nhiêu mi-li-lít si-rô?',
  mlAdd: 'Đổ {a} ml nước rồi đổ thêm {b} ml nước vào cùng một bình.',
  askMlTotal: 'Trong bình có tất cả bao nhiêu mi-li-lít nước?',
  mlDiff: 'Bình thứ nhất có {a} ml nước, bình thứ hai có {b} ml nước.',
  askMlDiff: 'Hai bình chênh nhau bao nhiêu mi-li-lít nước?',
  mlFill: 'Bình chứa được 100 ml nước. Đã đổ {a} ml nước rồi đổ thêm {b} ml nước.',
  askMlMissing: 'Cần đổ thêm bao nhiêu mi-li-lít nữa để đầy bình?',
  tempRead: 'Quan sát nhiệt kế.',
  askTemp: 'Nhiệt kế ở {place} chỉ bao nhiêu độ C?',
  tempHottest: 'Nhiệt độ buổi sáng ở ba nơi:',
  tempColdest: 'Nhiệt độ buổi sáng ở ba nơi:',
  askHottest: 'Nơi nào nóng nhất?',
  askColdest: 'Nơi nào lạnh nhất?',
  tempDrop: 'Buổi trưa nhiệt kế A chỉ {noon}°C. Buổi tối nhiệt kế B chỉ {night}°C.',
  askDrop: 'Buổi tối lạnh hơn buổi trưa bao nhiêu độ C?',
  tempCompare: 'Nhiệt độ buổi sáng ở hai nơi:',
  askTempDiff: 'Hai nơi chênh nhau bao nhiêu độ C?',
  askTempHotColdDiff: 'Nơi nóng nhất và nơi lạnh nhất chênh nhau bao nhiêu độ C?',
  tempHotDiff: 'Nhiệt độ buổi trưa ở ba nơi:',
  tempDropCompare:
    'Nhiệt kế A và B đo ở {x}: buổi trưa {a}°C, buổi tối {b}°C. Nhiệt kế C và D đo ở {y}: buổi trưa {c}°C, buổi tối {d}°C.',
  askBiggerDrop: 'Nơi nào lạnh đi nhiều hơn?',
  askDropDiff: 'Hai nơi giảm nhiệt độ chênh nhau bao nhiêu độ C?',
  sameDrop: 'Giảm bằng nhau',
  nounOpt: '{item}',
  item_pencil: 'bút chì',
  item_eraser: 'cục tẩy',
  item_ribbon: 'dải ruy băng',
  item_leaf: 'chiếc lá',
  item_crayon: 'cây bút sáp',
  item_candyBag: 'gói kẹo',
  item_sugarBag: 'gói đường',
  item_orange: 'quả cam',
  item_cake: 'cái bánh',
  // R254: balance-share objects (mid-sentence, lower-case) and gram-total
  // packets. Share keys are dedicated: the mass-volume table holds the
  // capitalised pick-weights / estimate spellings of the same objects.
  item_shareCandy: 'viên kẹo',
  item_shareGrape: 'quả nho',
  item_shareCookie: 'cái bánh quy',
  item_shareEgg: 'quả trứng',
  item_cookieBag: 'gói bánh quy',
  item_seedBag: 'gói hạt hướng dương',
  item_noodleBag: 'gói mì',
  ...PERIMETER_AREA_VI,
  ...LENGTH_VI,
  // Math plan Phase 4 mass/volume forms (mass-volume-format-strings.ts).
  ...massVolumeFormatStrings.vi,
  ...MEASUREMENT_EXTRA_VI,
};

const en: Record<keyof typeof vi, string> = {
  rulerCm: 'Put the {item} on the ruler.',
  rulerMm: 'Put the {item} on the ruler. Each small mark is 1 mm.',
  rulerShift: 'Put the {item} on the ruler. Look at both ends.',
  rulerChooseDrawing: 'Put the {item} on the ruler. Look at both ends, then pick the right length.',
  askLenChoose: 'Which length is right?',
  askLenCm: 'How many centimetres long is the {item}?',
  askLenMm: 'How many millimetres long is the {item}?',
  cmToMm: 'Measured: the {item} is {n} cm long. Fill in: {n} cm = ? mm',
  mmToCm: 'Measured: the {item} is {m} mm long. Fill in: {m} mm = ? cm',
  askNumber: 'The missing number is:',
  compareCmMm: 'Measured: the {x} is {a} cm, the {y} is {b} mm.',
  askLonger: 'Which one is longer?',
  sameLength: 'Same length',
  diffCmMm: 'Measured: the {x} is {a} cm, the {y} is {b} mm.',
  askToMm: 'Change: {a} cm = ? mm',
  askDiffMm: 'How many millimetres longer is the {x} than the {y}?',
  balanceRead: 'The balance is level: a {item} on one side, weights on the other.',
  askItemG: 'How many grams does the {item} weigh?',
  heavier: 'Weighed: the {x} is {a} g, the {y} is {b} g.',
  askHeavier: 'Which one is heavier?',
  sameWeight: 'Same weight',
  askHowMuchHeavier: 'How many grams heavier is it?',
  balanceShare:
    'The balance is level: {count} {item}(s) of equal weight on one side, weights on the other.',
  askWeightsTotal: 'How many grams do the weights make in all?',
  askEachG: 'How many grams does each {item} weigh?',
  gramTotal: 'Weighed: the {x} is {a} g, the {y} is {b} g.',
  askGramTotal: 'How many grams do both things weigh in all?',
  askGramTotalSweets: 'How many grams do both bags of sweets weigh in all?',
  gramTotalLeft:
    'Weighed: one bag of sweets is {a} g, another bag of sweets is {b} g. Mum takes {c} g of sweets out onto a plate for guests.',
  askGramLeft: 'How many grams of sweets are left?',
  jugRead: 'The jug holds {capacity} ml of water and has {marks} equal marks.',
  jugMarks: 'The jug holds {capacity} ml of water and has {marks} equal marks.',
  askPerMark: 'How many millilitres is one mark?',
  askWaterMl: 'How many millilitres of water are in the jug?',
  jugPour: 'The syrup bottle has {total} ml. Mum gives the child {cups} spoonfuls, {per} ml each.',
  askPoured: 'How many millilitres did the child drink in all?',
  askLeftMl: 'How many millilitres of syrup are left in the bottle?',
  mlAdd: 'Pour {a} ml of water, then pour in {b} ml more, into the same jug.',
  askMlTotal: 'How many millilitres of water are in the jug in all?',
  mlDiff: 'The first jug has {a} ml of water, the second jug has {b} ml.',
  askMlDiff: 'How many millilitres apart are the two jugs?',
  mlFill: 'The jug holds 100 ml of water. {a} ml has been poured in, then {b} ml more.',
  askMlMissing: 'How many more millilitres are needed to fill the jug?',
  tempRead: 'Look at the thermometer.',
  askTemp: 'How many degrees Celsius does the thermometer in {place} show?',
  tempHottest: 'Morning temperatures in three places:',
  tempColdest: 'Morning temperatures in three places:',
  askHottest: 'Which place is the hottest?',
  askColdest: 'Which place is the coldest?',
  tempDrop: 'At noon thermometer A shows {noon}°C. In the evening thermometer B shows {night}°C.',
  askDrop: 'How many degrees colder is the evening than noon?',
  tempCompare: 'Morning temperatures in two places:',
  askTempDiff: 'How many degrees Celsius apart are the two places?',
  askTempHotColdDiff: 'How many degrees Celsius apart are the hottest and coldest places?',
  tempHotDiff: 'Midday temperatures in three places:',
  tempDropCompare:
    'Thermometers A and B are in {x}: {a}°C at noon, {b}°C in the evening. Thermometers C and D are in {y}: {c}°C at noon, {d}°C in the evening.',
  askBiggerDrop: 'Which place cooled down more?',
  askDropDiff: 'How many degrees Celsius apart are the two temperature drops?',
  sameDrop: 'Same drop',
  nounOpt: '{item}',
  item_pencil: 'pencil',
  item_eraser: 'eraser',
  item_ribbon: 'ribbon',
  item_leaf: 'leaf',
  item_crayon: 'crayon',
  item_candyBag: 'bag of sweets',
  item_sugarBag: 'bag of sugar',
  item_orange: 'orange',
  item_cake: 'cake',
  item_shareCandy: 'sweet',
  item_shareGrape: 'grape',
  item_shareCookie: 'cookie',
  item_shareEgg: 'egg',
  item_cookieBag: 'bag of cookies',
  item_seedBag: 'bag of sunflower seeds',
  item_noodleBag: 'bag of noodles',
  ...PERIMETER_AREA_EN,
  ...LENGTH_EN,
  // Math plan Phase 4 mass/volume forms (mass-volume-format-strings.ts).
  ...massVolumeFormatStrings.en,
  ...MEASUREMENT_EXTRA_EN,
};

const ms = defineStrings('measurement', { vi, en });
/** Renders a measurement prompt; shared labels (units, numbers, letters) fall back to geometry. */
export const renderMeasurementPrompt = (prompt: PromptRef): string => {
  if (!(prompt.key in vi)) return renderGeometryPrompt(prompt);
  let shown = withBlankUnit(prompt);
  // The read-aloud area carries its number beside the Vietnamese words, so
  // the English screen reads the number in English, not in Vietnamese.
  const { w, n } = shown.params ?? {};
  if (getLanguage() === 'en' && typeof w === 'string' && typeof n === 'number') {
    const words = numberToEnglishWords(n);
    shown = {
      ...shown,
      params: {
        ...shown.params,
        w: w[0] === w[0]?.toUpperCase() ? words[0]?.toUpperCase() + words.slice(1) : words,
      },
    };
  }
  return renderPromptWith(ms as Translator, shown);
};
