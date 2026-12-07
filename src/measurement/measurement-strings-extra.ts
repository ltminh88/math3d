// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// a card for the polygon perimeter, a photo frame for the rectangle perimeter,
// a flower bed for the fence, two times / two days in one place for temperature
// compare, paper sheets for area-equal, a tile for the rectangle area. Spread
// into the measurement namespace (measurement-strings.ts) so the same renderer
// reads them.
export const MEASUREMENT_EXTRA_VI = {
  perimCard: 'Tấm thiệp có các cạnh như hình vẽ. Dán viền quanh tấm thiệp.',
  perimCardMissing: 'Tấm thiệp có chu vi {p} cm. Một cạnh chưa biết dài bao nhiêu.',
  rectFrame: 'Khung ảnh hình chữ nhật dài {a} cm, rộng {b} cm. Dán viền quanh khung ảnh.',
  rectFrameMixed:
    'Khung ảnh hình chữ nhật dài {a} dm, rộng {b} cm. Đổi chiều dài sang xăng-ti-mét rồi dán viền quanh khung ảnh.',
  rectFrameBack: 'Khung ảnh hình chữ nhật có chu vi {p} cm, chiều dài {a} cm.',
  fenceBed: 'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Bác Ba viền quanh bồn hoa.',
  fenceBedGate:
    'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Bác Ba viền quanh bồn hoa, chừa một lối đi rộng {g} m.',
  fenceBedWall:
    'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Một cạnh dài nằm sát tường nhà, không cần viền.',
  tempSameDay: 'Nhiệt độ ở {place} trong một ngày:',
  tempSameDays: 'Nhiệt độ buổi trưa ở {place} trong ba ngày:',
  tempDropSamePlace:
    'Nhiệt kế A và B đo ở {place} ngày thứ Hai: buổi trưa {a}°C, buổi tối {b}°C. Nhiệt kế C và D đo ở {place} ngày thứ Ba: buổi trưa {c}°C, buổi tối {d}°C.',
  areaPaperBigger: 'Hai mảnh giấy A và B, mỗi mảnh được ghép từ các ô vuông 1 cm².',
  areaPaperBiggerDiff:
    'Hai mảnh giấy A và B được ghép từ các ô vuông 1 cm². Mảnh giấy A có diện tích lớn hơn mảnh giấy B.',
  areaPaperEqual: 'Hai mảnh giấy được ghép từ các ô vuông 1 cm².',
  rectAreaTile: 'Viên gạch hình chữ nhật dài {a} cm, rộng {b} cm.',
  rectTileCut:
    'Viên gạch hình chữ nhật dài {a} cm, rộng {b} cm. Bạn cắt đi một hình vuông cạnh {c} cm ở một góc.',
};

export const MEASUREMENT_EXTRA_EN: Record<keyof typeof MEASUREMENT_EXTRA_VI, string> = {
  perimCard: 'A card has the sides shown in the picture. Put a border around the card.',
  perimCardMissing: 'A card has a perimeter of {p} cm. One side length is unknown.',
  rectFrame: 'A photo frame is {a} cm long and {b} cm wide. Put a border around the frame.',
  rectFrameMixed:
    'A photo frame is {a} dm long and {b} cm wide. Change the length to centimetres, then put a border around the frame.',
  rectFrameBack: 'A photo frame has a perimeter of {p} cm and a length of {a} cm.',
  fenceBed: 'A flower bed is {a} m long and {b} m wide. Mr Ba edges all around the bed.',
  fenceBedGate:
    'A flower bed is {a} m long and {b} m wide. Mr Ba edges all around it but leaves a {g} m path.',
  fenceBedWall:
    'A flower bed is {a} m long and {b} m wide. One long side runs along the house wall, so it needs no edging.',
  tempSameDay: 'Temperatures in {place} in one day:',
  tempSameDays: 'Midday temperatures in {place} over three days:',
  tempDropSamePlace:
    'Thermometers A and B are in {place} on Monday: {a}°C at noon, {b}°C in the evening. Thermometers C and D are in {place} on Tuesday: {c}°C at noon, {d}°C in the evening.',
  areaPaperBigger: 'Two paper sheets A and B, each made of 1 cm² squares.',
  areaPaperBiggerDiff:
    'Two paper sheets A and B are made of 1 cm² squares. Sheet A has a bigger area than sheet B.',
  areaPaperEqual: 'Two paper sheets are made of 1 cm² squares.',
  rectAreaTile: 'A rectangular tile is {a} cm long and {b} cm wide.',
  rectTileCut:
    'A rectangular tile is {a} cm long and {b} cm wide. A square with {c} cm sides is cut off a corner.',
};
