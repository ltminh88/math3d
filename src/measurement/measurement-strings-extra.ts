// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// a card for the polygon perimeter, a photo frame for the rectangle perimeter,
// a flower bed for the fence, two times / two days in one place for temperature
// compare, paper sheets for area-equal, a coloured paper sheet for the
// rectangle area. Spread
// into the measurement namespace (measurement-strings.ts) so the same renderer
// reads them.
export const MEASUREMENT_EXTRA_VI = {
  perimCard: 'Tấm thiệp có các cạnh như hình vẽ. Dán viền quanh tấm thiệp.',
  perimCardMissing: 'Tấm thiệp hình chữ nhật có chu vi {p} cm. Một cạnh dài {a} cm.',
  rectFrame: 'Khung ảnh hình chữ nhật dài {a} cm, rộng {b} cm. Dán viền quanh khung ảnh.',
  rectFrameMixed:
    'Khung ảnh hình chữ nhật dài {a} dm, rộng {b} cm. Đổi chiều dài sang xăng-ti-mét rồi dán viền quanh khung ảnh.',
  rectFrameBack: 'Khung ảnh hình chữ nhật có chu vi {p} cm, chiều dài {a} cm.',
  fenceBed: 'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Bác Ba viền quanh bồn hoa.',
  fenceBedGate:
    'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Bác Ba viền quanh bồn hoa, chừa một lối đi rộng {g} m.',
  fenceBedWall:
    'Bồn hoa hình chữ nhật dài {a} m, rộng {b} m. Một cạnh dài nằm sát tường nhà, không cần viền.',
  // The bed has edging, not a fence, and it is not a garden: the questions
  // name the bed and the edging (the legacy askPerimM/askFence say "mảnh vườn"
  // and "hàng rào").
  askPerimBed: 'Chu vi bồn hoa là bao nhiêu mét?',
  askBedEdge: 'Viền quanh bồn hoa dài bao nhiêu mét?',
  tempSameDay: 'Nhiệt độ ở {place} trong một ngày:',
  tempSameDays: 'Nhiệt độ buổi trưa ở {place} trong ba ngày:',
  tempDropSamePlace:
    'Nhiệt kế A và B đo ở {place} vào ngày thứ Hai: buổi trưa {a}°C, buổi tối {b}°C. Nhiệt kế C và D đo ở {place} vào ngày thứ Ba: buổi trưa {c}°C, buổi tối {d}°C.',
  // One place, two times / three days: the questions name the times and the
  // days, not "nơi" (the legacy askTempDiff/askHottest/askBiggerDrop/askDropDiff).
  askTempDiffDay: 'Buổi sáng và buổi tối chênh nhau bao nhiêu độ C?',
  askHottestDay: 'Ngày nào nóng nhất?',
  dayMon: 'Thứ hai',
  dayTue: 'Thứ ba',
  dayWed: 'Thứ tư',
  askTempDiffDays: 'Ngày nóng nhất và ngày lạnh nhất chênh nhau bao nhiêu độ C?',
  askBiggerDropDay: 'Ngày nào lạnh đi nhiều hơn?',
  askDropDiffDays: 'Hai ngày giảm nhiệt độ chênh nhau bao nhiêu độ C?',
  areaPaperBigger: 'Hai mảnh giấy kẻ ô vuông A và B, mỗi ô 1 cm².',
  areaPaperBiggerDiff:
    'Hai mảnh giấy kẻ ô vuông A và B, mỗi ô 1 cm². Mảnh giấy A có diện tích lớn hơn mảnh giấy B.',
  areaPaperEqual: 'Hai mảnh giấy kẻ ô vuông, mỗi ô 1 cm².',
  // The bigger/difference questions name the paper sheets, not abstract shapes
  // (the legacy askBigger says "Hình nào", askAreaMore says "hình A"/"hình B").
  askPaperMore: 'Mảnh giấy A lớn hơn mảnh giấy B bao nhiêu xăng-ti-mét vuông?',
  askPaperBigger: 'Mảnh giấy nào có diện tích lớn hơn?',
  // The tier-3 count step names the paper sheet too (the legacy askArea says
  // "Diện tích của hình" — askArea itself stays shared with meas-area-count).
  askPaperAreaEqual: 'Diện tích mỗi mảnh giấy là bao nhiêu xăng-ti-mét vuông?',
  rectAreaPaper: 'Miếng giấy màu hình chữ nhật dài {a} cm, rộng {b} cm.',
  rectPaperCut:
    'Miếng giấy màu hình chữ nhật dài {a} cm, rộng {b} cm. Bạn {name} cắt đi một hình vuông cạnh {c} cm ở một góc.',
  // The paper sheet is not a cardboard sheet: the cut form asks about the paper
  // sheet (the legacy askRectArea says "tấm bìa").
  askPaperArea: 'Diện tích miếng giấy màu lúc đầu là bao nhiêu xăng-ti-mét vuông?',
};

export const MEASUREMENT_EXTRA_EN: Record<keyof typeof MEASUREMENT_EXTRA_VI, string> = {
  perimCard: 'A card has the sides shown in the picture. Put a border around the card.',
  perimCardMissing: 'A rectangular card has a perimeter of {p} cm. One side is {a} cm long.',
  rectFrame: 'A photo frame is {a} cm long and {b} cm wide. Put a border around the frame.',
  rectFrameMixed:
    'A photo frame is {a} dm long and {b} cm wide. Change the length to centimetres, then put a border around the frame.',
  rectFrameBack: 'A photo frame has a perimeter of {p} cm and a length of {a} cm.',
  fenceBed: 'A flower bed is {a} m long and {b} m wide. Mr Ba edges all around the bed.',
  fenceBedGate:
    'A flower bed is {a} m long and {b} m wide. Mr Ba edges all around it but leaves a {g} m path.',
  fenceBedWall:
    'A flower bed is {a} m long and {b} m wide. One long side runs along the house wall, so it needs no edging.',
  askPerimBed: 'What is the perimeter of the flower bed, in metres?',
  askBedEdge: 'How many metres of edging are there around the flower bed?',
  tempSameDay: 'Temperatures in {place} in one day:',
  tempSameDays: 'Midday temperatures in {place} over three days:',
  tempDropSamePlace:
    'Thermometers A and B are in {place} on Monday: {a}°C at noon, {b}°C in the evening. Thermometers C and D are in {place} on Tuesday: {c}°C at noon, {d}°C in the evening.',
  askTempDiffDay: 'How many degrees Celsius apart are the morning and the evening?',
  askHottestDay: 'Which day is the hottest?',
  dayMon: 'Monday',
  dayTue: 'Tuesday',
  dayWed: 'Wednesday',
  askTempDiffDays: 'How many degrees Celsius apart are the hottest day and the coldest day?',
  askBiggerDropDay: 'Which day cooled down more?',
  askDropDiffDays: 'How many degrees Celsius apart are the two days’ temperature drops?',
  areaPaperBigger: 'Two sheets of squared paper, A and B, each square 1 cm².',
  areaPaperBiggerDiff:
    'Two sheets of squared paper, A and B, each square 1 cm². Sheet A has a bigger area than sheet B.',
  areaPaperEqual: 'Two sheets of squared paper, each square 1 cm².',
  askPaperMore: 'How many square centimetres bigger is paper sheet A than paper sheet B?',
  askPaperBigger: 'Which paper sheet has the bigger area?',
  askPaperAreaEqual: 'What is the area of each paper sheet, in square centimetres?',
  rectAreaPaper: 'A coloured paper sheet is {a} cm long and {b} cm wide.',
  rectPaperCut:
    'A coloured paper sheet is {a} cm long and {b} cm wide. {name} cuts off a square of side {c} cm from a corner.',
  askPaperArea: 'What was the area of the paper sheet at first, in square centimetres?',
};
