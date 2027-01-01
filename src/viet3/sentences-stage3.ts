// The sentences of stage 3, written for this game. A statement introduces somebody or something,
// tells what is done, or tells what something is like; never two of these at once. Its four cards
// make a sentence in one order only: the first alone begins with a capital letter, the last gets
// the full stop, and the two between them cannot change places.

export type StatementKind = 'introduces' | 'action' | 'quality';

export interface Statement {
  readonly kind: StatementKind;
  readonly cards: readonly string[];
}

const of =
  (kind: StatementKind) =>
  (row: string): Statement => ({ kind, cards: row.split('|') });

const INTRODUCES = [
  'Bác Bình|là|người gác cổng|của trường',
  'Mẹ em|là|bác sĩ|khoa mắt',
  'Hà Nội|là|thủ đô|của nước ta',
  'Bạn Chi|là|lớp trưởng|của lớp em',
  'Đây|là|bản đồ|của trường em',
  'Chủ Nhật|là|ngày nghỉ|của cả nhà',
  'Cây bút này|là|quà sinh nhật|của em',
  'Lan Anh|là|bạn thân|của em',
  'Ông nội em|là|thầy giáo|về hưu',
  'Cá heo|là|loài vật|sống dưới biển',
  'Kia|là|ngôi nhà|của bà ngoại',
  'Người|đứng cạnh mẹ|là|cô giáo em',
  'Con vật|nhà em nuôi|là|một chú mèo',
  'Món quà|em tặng mẹ|là|tấm thiệp này',
  'Trò chơi|em thích nhất|là|kéo co',
  'Món ăn|bà hay nấu|là|canh chua',
].map(of('introduces'));

const ACTIONS = [
  'Bố|đang sửa|xe đạp|cho em',
  'Mẹ|nấu|nồi canh cua|cho cả nhà',
  'Đàn kiến|tha|vụn bánh|về tổ',
  'Cô giáo|kể|chuyện cổ tích|cho cả lớp',
  'Bà|đan|chiếc khăn len|cho cháu',
  'Các bạn nam|đá cầu|dưới bóng|cây bàng',
  'Chim sẻ|nhặt|hạt thóc|trên sân',
  'Em|gấp|quần áo|giúp mẹ',
  'Chú mèo|rình|con chuột|sau cánh cửa',
  'Bác nông dân|gặt|lúa chín|ngoài đồng',
  'Lan|tưới|luống hoa cúc|trước nhà',
  'Cả lớp|hát|bài ca|chào năm học mới',
  'Chú thợ điện|thay|bóng đèn|ở lớp em',
  'Hai chị em|thả|thuyền giấy|trong chậu nước',
  'Ông|đang đọc|tờ báo mới|bên cửa sổ',
  'Gà mẹ|dẫn|đàn con|ra vườn',
].map(of('action'));

const QUALITIES = [
  'Mái tóc|của bà|đã|bạc trắng',
  'Quả na này|ngọt|hơn|quả hôm qua',
  'Nước suối|ở đây|rất|trong',
  'Con đường|tới trường|khá|xa',
  'Bộ lông|của chú thỏ|rất|mềm',
  'Chiếc cặp|của em|khá|nặng',
  'Giọng hát|của cô giáo|rất|ấm áp',
  'Mùa hè|ở quê em|rất|nóng',
  'Đôi mắt|của em bé|vừa to|vừa tròn',
  'Sân trường|giờ ra chơi|rất|ồn ào',
  'Cây bàng|trước cổng trường|rất|cao',
  'Căn bếp|của bà|luôn|sạch sẽ',
  'Vỏ|quả mít|rất|xù xì',
  'Bát canh|mẹ nấu|vẫn còn|nóng',
  'Anh trai|của em|vừa cao|vừa khoẻ',
  'Bài toán|hôm nay|không|khó lắm',
].map(of('quality'));

export const STATEMENTS: readonly Statement[] = [...INTRODUCES, ...ACTIONS, ...QUALITIES];

/** Each has a word that asks. Without their mark, like the calls below. */
export const QUESTIONS: readonly string[] = [
  'Bạn tên là gì',
  'Hôm nay là thứ mấy',
  'Ai trực nhật sáng nay',
  'Nhà bạn ở đâu',
  'Bao giờ lớp mình đi tham quan',
  'Quyển sách này của ai',
  'Vì sao em bé khóc',
  'Mấy giờ tàu tới ga',
  'Bạn làm xong bài tập chưa',
  'Con mèo trốn ở chỗ nào',
  'Cậu thích môn học nào nhất',
  'Mẹ đi chợ mua gì thế',
  'Trong hộp có bao nhiêu viên bi',
  'Bà đã uống thuốc chưa ạ',
  'Chiếc ô này có phải của cậu không',
  'Làm thế nào để gấp thuyền giấy',
];

/** What bursts out of somebody glad, surprised or sorry: each has a word that says so. */
export const CALLS: readonly string[] = [
  'Ôi, cầu vồng đẹp quá',
  'Chà, quả dưa hấu to thật',
  'Cậu vẽ giỏi quá',
  'Hôm nay vui ơi là vui',
  'A, bố về rồi',
  'Ái chà, nước lạnh quá',
  'Ôi, em bé đáng yêu quá',
  'Chao ôi, biển rộng quá',
  'Hoan hô, đội mình thắng rồi',
  'A, kính của ông đây rồi',
  'Ồ, bánh bà làm ngon tuyệt',
  'Ô, cây nấm to quá',
  'Ôi, tớ quên mang ô rồi',
  'Con diều bay cao quá',
  'Eo ơi, quả khế chua quá',
  'Thích quá, mai lớp mình đi chơi',
];
