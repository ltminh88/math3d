// Texts of the polyline and collinear-point items (Math plan Phase 10), own wording; spread
// into the geometry namespace (geometry-strings.ts) so the same renderer reads them.
export const POINT_PATH_VI = {
  polyText2: 'Đường gấp khúc {name} gồm hai đoạn thẳng: {s1} dài {a} cm, {s2} dài {b} cm.',
  polyText3:
    'Đường gấp khúc {name} gồm ba đoạn thẳng: {s1} dài {a} cm, {s2} dài {b} cm, {s3} dài {c} cm.',
  polyText4:
    'Đường gấp khúc {name} gồm bốn đoạn thẳng: {s1} dài {a} cm, {s2} dài {b} cm, {s3} dài {c} cm, {s4} dài {d} cm.',
  polyScene: 'Quan sát đường gấp khúc {name} và độ dài các đoạn thẳng ghi trên hình.',
  polyEqual: 'Đường gấp khúc {name} gồm {n} đoạn thẳng dài bằng nhau, mỗi đoạn dài {a} cm.',
  polyMixed:
    'Độ dài các đoạn ghi trên hình: có đoạn tính bằng xăng-ti-mét, có đoạn tính bằng mi-li-mét.',
  polyCompare: 'Quan sát hai đường gấp khúc {p} và {q}.',
  askPolyLen: 'Độ dài đường gấp khúc {name} là bao nhiêu xăng-ti-mét?',
  askPolyLenMm: 'Độ dài đường gấp khúc {name} là bao nhiêu mi-li-mét?',
  askPolyLonger: 'Đường gấp khúc nào dài hơn?',
  pathName: 'Đường gấp khúc {s}',
  polySame: 'Hai đường dài bằng nhau',
  colPickLook: 'Quan sát các điểm trong hình. Em có thể đặt thước thẳng lên hình để kiểm tra.',
  colCheckLook: 'Quan sát các điểm trong hình.',
  colCountLook: 'Quan sát các điểm trong hình. Dùng thước thẳng kiểm tra từng bộ ba điểm.',
  askColPick: 'Ba điểm nào thẳng hàng?',
  stmtCol: 'Ba điểm {a}, {b}, {c} thẳng hàng.',
  askColCount: 'Trong hình có mấy bộ ba điểm thẳng hàng?',
  triple: '{a}, {b}, {c}',
};

export const POINT_PATH_EN: Record<keyof typeof POINT_PATH_VI, string> = {
  polyText2: 'Polyline {name} has two segments: {s1} is {a} cm and {s2} is {b} cm.',
  polyText3:
    'Polyline {name} has three segments: {s1} is {a} cm, {s2} is {b} cm and {s3} is {c} cm.',
  polyText4:
    'Polyline {name} has four segments: {s1} is {a} cm, {s2} is {b} cm, {s3} is {c} cm and {s4} is {d} cm.',
  polyScene: 'Look at polyline {name} and the segment lengths on the picture.',
  polyEqual: 'Polyline {name} has {n} equal segments, each {a} cm long.',
  polyMixed: 'Lengths on the picture: some segments are in centimetres, some in millimetres.',
  polyCompare: 'Look at the two polylines {p} and {q}.',
  askPolyLen: 'How long is polyline {name}, in centimetres?',
  askPolyLenMm: 'How long is polyline {name}, in millimetres?',
  askPolyLonger: 'Which polyline is longer?',
  pathName: 'Polyline {s}',
  polySame: 'They are the same length',
  colPickLook: 'Look at the points in the picture. You can lay a ruler on it to check.',
  colCheckLook: 'Look at the points in the picture.',
  colCountLook: 'Look at the points in the picture. Check every set of three with a ruler.',
  askColPick: 'Which three points are in a straight line?',
  stmtCol: 'Points {a}, {b} and {c} are in a straight line.',
  askColCount: 'How many sets of three points in a straight line are there?',
  triple: '{a}, {b}, {c}',
};
