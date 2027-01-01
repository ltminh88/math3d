import type { defineStrings } from '../../i18n/i18n';
import { DIAL_HINT_STRINGS as DIAL } from './workshop-dial-hints';
import { WORKSHOP_FORM_HINT_STRINGS as FORM } from './workshop-form-hint-strings';
import { WORKSHOP_STEP_WORDS as WORDS } from './workshop-step-in-words';

/**
 * Workshop hints (vi source, short sentences for 7-9 year olds; en mirror). No text writes an
 * answer: rung 3 leaves an expression ("Tính 5 × 4 nhé.") for the child to work out.
 */
const vi = {
  h1: 'Nhìn kĩ hình vẽ rồi thử lại nhé. Bạn làm được mà!',
  h2Look: 'Đọc lại đề thật chậm và nhìn kĩ hình vẽ nhé.',
  h2Ruler: 'Đếm từ đầu này tới đầu kia. Vạch lớn là 1 cm, vạch nhỏ là 1 mm.',
  h2Mm: '1 xăng-ti-mét bằng 10 mi-li-mét.',
  h2DmToCm: '1 đề-xi-mét bằng 10 xăng-ti-mét.',
  h2Compare: 'Đổi về cùng một đơn vị rồi mới so sánh. 1 cm dài bằng 10 mm.',
  h2Gram: 'Cân thăng bằng thì hai bên nặng bằng nhau: cộng các quả cân lại.',
  h2Heavier: 'Vật nào nhiều gam hơn thì nặng hơn.',
  h2HeavierBy: 'Muốn biết nặng hơn bao nhiêu gam, lấy số gam lớn trừ số gam bé.',
  h2Share: 'Các vật nặng bằng nhau: chia đều tổng số gam cho số vật.',
  h2PerMark: 'Các vạch chia đều cả bình: chia số mi-li-lít của bình cho số vạch.',
  h2Ml: 'Xem nước lên tới vạch nào, rồi đếm xem có mấy vạch nước.',
  h2Poured: 'Mỗi thìa lấy như nhau. Mật ong còn lại là mật ong lúc đầu bớt đi phần đã lấy.',
  h2PouredEach: 'Mỗi thìa lấy như nhau: nhân số thìa với số mi-li-lít mỗi thìa.',
  h2Temp: 'Nhìn đỉnh cột màu đỏ, rồi đọc vạch ngang với nó.',
  h2TempCompare: 'Cột màu đỏ càng cao thì càng nóng, càng thấp thì càng lạnh.',
  h2Perim: 'Chu vi là đi một vòng quanh viền: cộng độ dài tất cả các cạnh.',
  h2SquareSide: 'Cạnh hình vuông bằng chu vi chia cho 4.',
  h2AreaCount: 'Diện tích là đếm ô vuông phủ kín hình. Mỗi ô là 1 cm².',
  h2AreaRect: 'Diện tích hình chữ nhật: chiều dài nhân chiều rộng. Hình vuông: cạnh nhân cạnh.',
  h2Unit: 'Chu vi đo độ dài đường viền. Diện tích đo phần mặt phủ kín bằng ô vuông.',
  h2Ladder: 'Xuống thang nhân 10: 1 m = 10 dm = 100 cm = 1 000 mm. Lên thang chia 10.',
  h2PickUnit: 'Thử ghép số {n} với từng đơn vị rồi tưởng tượng: dài cỡ nào mới giống vật thật?',
  h2SameUnit: 'Các số đo cùng một đơn vị rồi, nên cứ cộng hoặc trừ như với số thường.',
  h3Look: 'Làm từng bước một: viết ra những số đã biết trước nhé.',
  // "Các", not "hai": three lengths to put in order can have three units.
  h3Ladder: 'Đếm xem các đơn vị cách nhau mấy bậc: mỗi bậc nhân hoặc chia 10 một lần nhé.',
  // For an answer of 10, which the "chia 10" would give away.
  h3LadderInWords: 'Đếm xem hai đơn vị cách nhau mấy bậc trên thang, rồi đi từng bậc một nhé.',
  // One decimetre by its centimetres: a hand span is one of the things to measure.
  h3PickUnit: '1 mm cỡ đầu bút chì, 1 cm cỡ móng tay, 1 dm là 10 cm, 1 m cỡ hai tay dang.',
  h3JoinOrCut: 'Nối thêm thì dài ra, nên cộng. Cắt đi thì ngắn lại, nên trừ.',
  h3OneUnitFirst: 'Đổi hết ra {to} trước, rồi mới cộng hoặc trừ nhé.',
  h3RulerStart: 'Vật bắt đầu ở vạch {start} {u}. Đếm tiếp tới đầu kia nhé.',
  h3CmToMm: '{n} cm bằng {n} × 10 mm.',
  h3MmToCm: '{m} mm là mấy chục mm? Mỗi chục là 1 cm.',
  h3ToMm: 'Đổi {a} cm ra mi-li-mét trước: {a} lần 10 mm.',
  h3DmToCm: '{a} dm là {a} × 10 cm.',
  h3DiffMm: 'Lấy số mi-li-mét vừa đổi trừ đi {b} mm.',
  h3Weights: 'Cộng các quả cân: {expr}.',
  h3Heavier: 'So sánh {a} g với {b} g nhé.',
  h3Minus: 'Tính {big} − {small} nhé.',
  h3Share: 'Lấy tổng số gam chia cho {count}.',
  h3PerMark: 'Tính {capacity} : {marks} nhé.',
  h3JugCount: 'Mỗi vạch là {capacity} : {marks} mi-li-lít. Đếm số vạch có nước nhé.',
  h3Poured: 'Tính {per} × {cups} nhé.',
  h3LeftMl: 'Lấy {total} ml trừ đi số mi-li-lít đã múc ra.',
  h3Temp: 'Mỗi vạch nhỏ là {step} độ. Đếm tiếp từ vạch có số ở ngay dưới đỉnh cột đỏ.',
  h3Sum: 'Cộng các cạnh: {expr}.',
  h3Missing: 'Lấy {p} trừ đi tổng các cạnh đã biết: {expr}.',
  h3HalfBack: 'Chiều dài cộng chiều rộng là nửa chu vi: tính {p} : 2.',
  h3Plus: 'Tính {a} + {b} nhé.',
  h3Width: 'Lấy nửa chu vi trừ đi chiều dài {a} cm.',
  h3Rect: 'Tính ({a} + {b}) × 2 nhé.',
  // R295 (S4): the unit word is spelled out, one style everywhere.
  h3RectMixed: 'Đổi {a} dm sang xăng-ti-mét rồi tính (chiều dài + {b}) × 2 nhé.',
  h3Square: 'Hình vuông có 4 cạnh bằng nhau: tính {s} × 4.',
  h3SquareBack: 'Hình vuông có 4 cạnh bằng nhau: tính {p} : 4.',
  h3Gate: 'Tính chu vi trước, rồi trừ đi phần cổng {g} m.',
  h3Wall: 'Chỉ rào ba cạnh: tính {a} + {b} + {b}.',
  h3Rows: 'Đặt từng hàng ô vuông, đếm mỗi hàng rồi cộng các hàng lại.',
  h3AreaMore: 'Lấy diện tích hình A trừ đi diện tích hình B.',
  h3AreaRect: 'Mỗi hàng có {a} ô vuông, có {b} hàng: tính {a} × {b}.',
  h3Square2: 'Tính {s} × {s} nhé.',
  // R295 (S2): grade 3 writes the division with ":", and the hint says the
  // next step too (the side, then side × side).
  h3SquareFromPerim: 'Cạnh hình vuông là {p} : 4. Rồi tính cạnh × cạnh nhé.',
  h3LeftArea: 'Lấy diện tích lúc đầu trừ đi diện tích phần cắt đi.',
  h3Double: 'Gấp đôi diện tích thẻ đỏ: nhân với 2.',
  h3SideFromArea: 'Tìm số nhân với chính nó thì bằng diện tích thẻ vàng.',
  h3DoublePaper: 'Gấp đôi diện tích miếng giấy đỏ: nhân với 2.',
  h3SideFromAreaPaper: 'Tìm số nhân với chính nó thì bằng diện tích miếng giấy vàng.',
  h3Unit: 'Đơn vị diện tích là ô vuông dùng để đo.',
  mPerimNotArea: 'Đó là chu vi đấy! Diện tích là số ô vuông phủ kín hình.',
  mAreaNotPerim: 'Đó là diện tích đấy! Chu vi là độ dài quanh viền; câu này hỏi độ dài.',
  mReadEnd: 'Vật không bắt đầu ở vạch 0 đâu. Xem kĩ đầu bên trái nhé.',
  mCountMarks: 'Đó mới là số vạch, chưa phải số mi-li-lít đâu.',
};

const en: Record<keyof typeof vi, string> = {
  h1: 'Look closely at the picture and try again. You can do it!',
  h2Look: 'Read the task again slowly and look at the picture.',
  h2Ruler: 'Count from end to end. Each big mark is 1 cm; each small mark is 1 mm.',
  h2Mm: 'One centimetre is 10 millimetres.',
  h2DmToCm: 'One decimetre is 10 centimetres.',
  h2Compare: 'Change to the same unit before comparing. 1 cm is as long as 10 mm.',
  h2Gram: 'A level balance weighs the same on both sides: add up the weights.',
  h2Heavier: 'More grams means heavier.',
  h2HeavierBy: 'To find how many grams heavier, take the smaller number from the bigger.',
  h2Share: 'They all weigh the same: share the total grams equally among them.',
  h2PerMark: 'The marks split the whole jug equally: divide its millilitres by the marks.',
  h2Ml: 'See which mark the water reaches, then count the marks of water.',
  h2Poured: 'Each spoonful is the same. What is left is the start minus what was taken out.',
  h2PouredEach: 'Each spoonful is the same: multiply the spoonfuls by the millilitres in one.',
  h2Temp: 'Look at the top of the red column and read the mark beside it.',
  h2TempCompare: 'The higher the red column, the hotter; the lower, the colder.',
  h2Perim: 'The perimeter is a walk once round the edge: add up all the sides.',
  h2SquareSide: 'The side of a square is the perimeter divided by 4.',
  h2AreaCount: 'The area is counting the squares that cover the shape. Each square is 1 cm².',
  h2AreaRect: 'Rectangle area: length times width. Square: side times side.',
  h2Unit: 'Perimeter measures the edge. Area measures the surface covered by squares.',
  h2Ladder: 'Down the ladder ×10: 1 m = 10 dm = 100 cm = 1,000 mm. Up it, ÷10.',
  h2PickUnit: 'Try {n} with each unit and picture it: which length looks like the real thing?',
  h2SameUnit: 'The lengths are already in one unit: add or subtract them like plain numbers.',
  h3Look: 'Go one step at a time: write down the numbers you know first.',
  h3Ladder: 'Count the rungs between the units: each one is ×10 or ÷10 once.',
  h3LadderInWords: 'Count the rungs between the two units, then go one rung at a time.',
  h3PickUnit: '1 mm is like a pencil tip, 1 cm a fingernail, 1 dm is 10 cm, 1 m open arms.',
  h3JoinOrCut: 'Joining makes it longer, so add. Cutting makes it shorter, so subtract.',
  h3OneUnitFirst: 'Change everything to {to} first, then add or subtract.',
  h3RulerStart: 'The object starts at the {start} {u} mark. Count on to the other end.',
  h3CmToMm: '{n} cm is {n} times 10 mm.',
  h3MmToCm: 'How many tens of mm are in {m} mm? Each ten is 1 cm.',
  h3ToMm: 'Change {a} cm to millimetres first: {a} times 10 mm.',
  h3DmToCm: '{a} dm is {a} × 10 cm.',
  h3DiffMm: 'Take {b} mm away from the millimetres you found.',
  h3Weights: 'Add the weights: {expr}.',
  h3Heavier: 'Compare {a} g with {b} g.',
  h3Minus: 'Work out {big} − {small}.',
  h3Share: 'Divide the total grams by {count}.',
  h3PerMark: 'Work out {capacity} ÷ {marks}.',
  h3JugCount: 'Each mark is {capacity} ÷ {marks} millilitres. Count the marks of water.',
  h3Poured: 'Work out {per} × {cups}.',
  h3LeftMl: 'Start with {total} ml, then take away the honey that was spooned out.',
  h3Temp: 'Each small mark is {step} degrees. Count on from the number below the top.',
  h3Sum: 'Add the sides: {expr}.',
  h3Missing: 'Take the known sides away from {p}: {expr}.',
  h3HalfBack: 'Length plus width is half the perimeter: work out {p} ÷ 2.',
  h3Plus: 'Work out {a} + {b}.',
  h3Width: 'Take the length {a} cm away from half the perimeter.',
  h3Rect: 'Work out ({a} + {b}) × 2.',
  h3RectMixed: 'Change {a} dm to centimetres, then work out (length + {b}) × 2.',
  h3Square: 'A square has 4 equal sides: work out {s} × 4.',
  h3SquareBack: 'A square has 4 equal sides: work out {p} ÷ 4.',
  h3Gate: 'Find the perimeter first, then take away the {g} m gate.',
  h3Wall: 'Only three sides get a fence: work out {a} + {b} + {b}.',
  h3Rows: 'Lay the squares row by row, count each row, then add the rows.',
  h3AreaMore: 'Take the area of shape B away from the area of shape A.',
  h3AreaRect: 'Each row has {a} squares and there are {b} rows: work out {a} × {b}.',
  h3Square2: 'Work out {s} × {s}.',
  h3SquareFromPerim: 'Each side is {p} ÷ 4. Then work out side × side.',
  h3LeftArea: 'Take the cut-off area away from the area at the start.',
  h3Double: 'Double the area of the red card: times 2.',
  h3SideFromArea: 'Find the number that times itself makes the area of the yellow card.',
  h3DoublePaper: 'Double the area of the red paper: times 2.',
  h3SideFromAreaPaper: 'Find the number that times itself makes the area of the yellow paper.',
  h3Unit: 'Area units are named after the square used to measure.',
  mPerimNotArea: 'That is the perimeter! The area is the number of squares covering the shape.',
  mAreaNotPerim:
    'That is the area! The perimeter is the length round the edge; this asks for a length.',
  mReadEnd: 'The object does not start at 0. Look at its left end.',
  mCountMarks: 'That is the number of marks, not the millilitres yet.',
};

const define = (defineFn: typeof defineStrings) =>
  defineFn('workshopHints', {
    vi: { ...vi, ...FORM.vi, ...WORDS.vi, ...DIAL.vi },
    en: { ...en, ...FORM.en, ...WORDS.en, ...DIAL.en },
  });

export type WorkshopHintStrings = ReturnType<typeof define>;

let cached: WorkshopHintStrings | undefined;

/** The workshop hint translator (namespace registered on first use, shared by the workshop and
 * the lesson dialog). */
export function workshopHintStrings(defineFn: typeof defineStrings): WorkshopHintStrings {
  cached ??= define(defineFn);
  return cached;
}
