// Texts of perimeter and area items (KNTT T2 B50-B52), vi source, en mirror. Rendered through
// renderMeasurementPrompt (measurement-strings.ts).
import { AREA_CM2_EN, AREA_CM2_VI } from './area-cm2-strings';

export const PERIMETER_AREA_VI = {
  perimSum: 'Quan sát độ dài các cạnh của hình.',
  askPerim: 'Chu vi của hình là bao nhiêu xăng-ti-mét?',
  perimMissing: 'Hình có chu vi {p} cm. Một cạnh chưa biết dài bao nhiêu.',
  askMissing: 'Cạnh chưa biết dài bao nhiêu xăng-ti-mét?',
  rectPerim: 'Hình chữ nhật có chiều dài {a} cm, chiều rộng {b} cm.',
  // Phase 5 mixed-units: the long side is given in dm, the short side in cm.
  // R295 (S4): the unit word is spelled out, one style everywhere.
  rectPerimMixed:
    'Hình chữ nhật có chiều dài {a} dm, chiều rộng {b} cm. Đổi chiều dài sang xăng-ti-mét rồi tính chu vi.',
  askDmToCm: 'Chiều dài bằng bao nhiêu xăng-ti-mét?',
  askHalfPerim: 'Chiều dài cộng chiều rộng bằng bao nhiêu xăng-ti-mét?',
  askPerimRect: 'Chu vi hình chữ nhật là bao nhiêu xăng-ti-mét?',
  rectPerimBack: 'Hình chữ nhật có chu vi {p} cm, chiều dài {a} cm.',
  askWidth: 'Chiều rộng là bao nhiêu xăng-ti-mét?',
  squarePerim: 'Hình vuông có cạnh {s} cm.',
  askPerimSquare: 'Chu vi hình vuông là bao nhiêu xăng-ti-mét?',
  wireSquare: 'Một sợi dây dài {p} cm. Uốn cả sợi dây thành một hình vuông, vừa hết dây.',
  askSide: 'Cạnh hình vuông dài bao nhiêu xăng-ti-mét?',
  fence: 'Mảnh vườn hình chữ nhật dài {a} m, rộng {b} m. Bác Ba rào xung quanh vườn.',
  fenceGate:
    'Mảnh vườn hình chữ nhật dài {a} m, rộng {b} m. Bác Ba rào xung quanh vườn, chừa một cổng rộng {g} m.',
  fenceWall:
    'Mảnh vườn hình chữ nhật dài {a} m, rộng {b} m. Một cạnh dài nằm sát tường nhà, không cần rào.',
  askPerimM: 'Chu vi mảnh vườn là bao nhiêu mét?',
  askFence: 'Hàng rào dài bao nhiêu mét?',
  areaCount: 'Hình được ghép từ các ô vuông 1 cm².',
  askArea: 'Diện tích của hình là bao nhiêu xăng-ti-mét vuông?',
  askAreaEach: 'Diện tích mỗi hình là bao nhiêu xăng-ti-mét vuông?',
  areaUnit: 'Hình được ghép từ các ô vuông 1 cm².',
  askCellCount: 'Hình gồm bao nhiêu ô vuông 1 cm²?',
  areaDiff: 'Hình A và hình B được ghép từ các ô vuông 1 cm².',
  askAreaOf: 'Diện tích hình {l} là bao nhiêu xăng-ti-mét vuông?',
  askAreaMore: 'Diện tích hình A lớn hơn hình B bao nhiêu xăng-ti-mét vuông?',
  areaBigger: 'Hình A và hình B, mỗi hình được ghép từ các ô vuông 1 cm².',
  askBigger: 'Hình nào có diện tích lớn hơn?',
  sameArea: 'Diện tích bằng nhau',
  areaBiggerDiff:
    'Hình A và hình B được ghép từ các ô vuông 1 cm². Hình A có diện tích lớn hơn hình B.',
  areaEqual: 'Hai hình được ghép từ các ô vuông 1 cm².',
  rectArea: 'Hình chữ nhật có chiều dài {a} cm, chiều rộng {b} cm.',
  askAreaRect: 'Diện tích hình chữ nhật là bao nhiêu xăng-ti-mét vuông?',
  askAreaRectNum: 'Số đo diện tích hình chữ nhật là bao nhiêu?',
  rectCut:
    'Tấm bìa hình chữ nhật dài {a} cm, rộng {b} cm. Bạn cắt đi một hình vuông cạnh {c} cm ở một góc.',
  askRectArea: 'Diện tích tấm bìa lúc đầu là bao nhiêu xăng-ti-mét vuông?',
  askCutArea: 'Diện tích hình vuông cắt đi là bao nhiêu xăng-ti-mét vuông?',
  askLeftArea: 'Diện tích phần còn lại là bao nhiêu xăng-ti-mét vuông?',
  squareArea: 'Hình vuông có cạnh {s} cm.',
  // Phase 5 from-perimeter: the perimeter is given, the side then the area.
  squareFromPerim: 'Hình vuông có chu vi {p} cm.',
  askSideFromPerim: 'Cạnh hình vuông dài bao nhiêu xăng-ti-mét?',
  // Phase 02: two more framings for the same square (tile, card) so tiers 1–2 clear 12.
  squareAreaTile: 'Viên gạch hình vuông có cạnh {s} cm.',
  squareAreaCard: 'Tấm bìa hình vuông có cạnh {s} cm.',
  askAreaSquare: 'Diện tích hình vuông là bao nhiêu xăng-ti-mét vuông?',
  askAreaSquareNum: 'Số đo diện tích hình vuông là bao nhiêu?',
  squareFromRect:
    'Thẻ đỏ hình chữ nhật dài {b} cm, rộng {a} cm. Thẻ vàng hình vuông có diện tích gấp đôi thẻ đỏ.',
  // Phase 02: the same double-area pair as a tile, so tier 3 clears 12 (7 pairs × 2).
  squareFromRectTile:
    'Viên gạch hình chữ nhật dài {b} cm, rộng {a} cm. Viên gạch hình vuông có diện tích gấp đôi viên gạch hình chữ nhật.',
  askRedArea: 'Diện tích thẻ đỏ là bao nhiêu xăng-ti-mét vuông?',
  askYellowArea: 'Diện tích thẻ vàng là bao nhiêu xăng-ti-mét vuông?',
  askYellowSide: 'Cạnh thẻ vàng dài bao nhiêu xăng-ti-mét?',
  squareFromRectPaper:
    'Miếng giấy đỏ hình chữ nhật dài {b} cm, rộng {a} cm. Miếng giấy vàng hình vuông có diện tích gấp đôi miếng giấy đỏ.',
  askRedPaperArea: 'Diện tích miếng giấy đỏ là bao nhiêu xăng-ti-mét vuông?',
  askYellowPaperArea: 'Diện tích miếng giấy vàng là bao nhiêu xăng-ti-mét vuông?',
  askYellowPaperSide: 'Cạnh miếng giấy vàng dài bao nhiêu xăng-ti-mét?',
  askRedTileArea: 'Diện tích viên gạch hình chữ nhật là bao nhiêu xăng-ti-mét vuông?',
  askYellowTileArea: 'Diện tích viên gạch hình vuông là bao nhiêu xăng-ti-mét vuông?',
  askYellowTileSide: 'Cạnh viên gạch hình vuông dài bao nhiêu xăng-ti-mét?',
  ...AREA_CM2_VI,
};

export const PERIMETER_AREA_EN: Record<keyof typeof PERIMETER_AREA_VI, string> = {
  perimSum: 'Look at the side lengths of the shape.',
  askPerim: 'What is the perimeter of the shape, in centimetres?',
  perimMissing: 'The shape has a perimeter of {p} cm. One side length is unknown.',
  askMissing: 'How many centimetres long is the unknown side?',
  rectPerim: 'A rectangle is {a} cm long and {b} cm wide.',
  rectPerimMixed:
    'A rectangle is {a} dm long and {b} cm wide. Change the length to centimetres, then find the perimeter.',
  askDmToCm: 'How many centimetres long is it?',
  askHalfPerim: 'Length plus width is how many centimetres?',
  askPerimRect: 'What is the perimeter of the rectangle, in centimetres?',
  rectPerimBack: 'A rectangle has a perimeter of {p} cm and a length of {a} cm.',
  askWidth: 'How many centimetres wide is it?',
  squarePerim: 'A square has sides of {s} cm.',
  askPerimSquare: 'What is the perimeter of the square, in centimetres?',
  wireSquare: 'A {p} cm wire is bent into a square, using all of it.',
  askSide: 'How many centimetres long is a side of the square?',
  fence: 'A rectangular garden is {a} m long and {b} m wide. Mr Ba fences all around it.',
  fenceGate:
    'A rectangular garden is {a} m long and {b} m wide. Mr Ba fences all around it but leaves a {g} m gate.',
  fenceWall:
    'A rectangular garden is {a} m long and {b} m wide. One long side runs along the house wall, so it needs no fence.',
  askPerimM: 'What is the perimeter of the garden, in metres?',
  askFence: 'How many metres of fence are there?',
  areaCount: 'The shape is made of 1 cm² squares.',
  askArea: 'What is the area of the shape, in square centimetres?',
  askAreaEach: 'What is the area of each shape, in square centimetres?',
  areaUnit: 'The shape is made of 1 cm² squares.',
  askCellCount: 'How many 1 cm² squares make the shape?',
  areaDiff: 'Shapes A and B are made of 1 cm² squares.',
  askAreaOf: 'What is the area of shape {l}, in square centimetres?',
  askAreaMore: 'How many square centimetres bigger is shape A than shape B?',
  areaBigger: 'Shapes A and B are each made of 1 cm² squares.',
  askBigger: 'Which shape has the bigger area?',
  sameArea: 'Same area',
  areaBiggerDiff:
    'Shapes A and B are made of 1 cm² squares. Shape A has a bigger area than shape B.',
  areaEqual: 'Two shapes are made of 1 cm² squares.',
  rectArea: 'A rectangle is {a} cm long and {b} cm wide.',
  askAreaRect: 'What is the area of the rectangle, in square centimetres?',
  askAreaRectNum: 'The area of the rectangle is:',
  rectCut: 'A card is {a} cm long and {b} cm wide. A square with {c} cm sides is cut off a corner.',
  askRectArea: 'What was the area of the card at first, in square centimetres?',
  askCutArea: 'What is the area of the square cut off, in square centimetres?',
  askLeftArea: 'What is the area of the part left, in square centimetres?',
  squareArea: 'A square has sides of {s} cm.',
  squareFromPerim: 'A square has a perimeter of {p} cm.',
  askSideFromPerim: 'How many centimetres long is a side of the square?',
  squareAreaTile: 'A square tile has sides of {s} cm.',
  squareAreaCard: 'A square card has sides of {s} cm.',
  askAreaSquare: 'What is the area of the square, in square centimetres?',
  askAreaSquareNum: 'The area of the square is:',
  squareFromRect:
    'A red card is {b} cm long and {a} cm wide. A yellow square card has twice its area.',
  squareFromRectTile:
    'A rectangular tile is {b} cm long and {a} cm wide. A square tile has twice its area.',
  askRedArea: 'What is the area of the red card, in square centimetres?',
  askYellowArea: 'What is the area of the yellow card, in square centimetres?',
  askYellowSide: 'How many centimetres long is a side of the yellow card?',
  squareFromRectPaper:
    'A red paper rectangle is {b} cm long and {a} cm wide. A yellow paper square has twice its area.',
  askRedPaperArea: 'What is the area of the red paper, in square centimetres?',
  askYellowPaperArea: 'What is the area of the yellow paper, in square centimetres?',
  askYellowPaperSide: 'How many centimetres long is a side of the yellow paper?',
  askRedTileArea: 'What is the area of the rectangular tile, in square centimetres?',
  askYellowTileArea: 'What is the area of the square tile, in square centimetres?',
  askYellowTileSide: 'How many centimetres long is a side of the square tile?',
  ...AREA_CM2_EN,
};
