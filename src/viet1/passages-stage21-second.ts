// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_SECOND: readonly LongPassage[] = [
  {
    sentences: [
      'Lan nhặt lá ở sân chiều nay.',
      'Lan bỏ lá khô vào giỏ ở vườn.',
      'Tối nay chú cầm giỏ rất nhẹ.',
    ],
    questions: [
      { ask: 'Lá được ai nhặt?', right: 'Lan', wrong: ['chú', 'bạn Hà'] },
      { ask: 'Lan nhặt lá ở đâu?', right: 'sân', wrong: ['vườn', 'chợ'] },
      { ask: 'Giỏ nhẹ vì sao?', right: 'lá khô', wrong: ['lá ướt', 'giỏ to'] },
    ],
  },
  {
    // 10, home
    sentences: [
      'Ông kê ghế cạnh cửa sổ.',
      'Buổi sáng ông ngồi ghế đọc sách.',
      'Chiều đến, ông ngắm vườn cười vui.',
    ],
    pictures: ['🪑', '🚪'],
    questions: [
      { ask: 'Ông kê ghế ở đâu?', right: 'cửa sổ', wrong: ['bàn', 'bếp'] },
      { ask: 'Ông đọc sách khi nào?', right: 'buổi sáng', wrong: ['chiều', 'buổi tối'] },
      { ask: 'Ông cười vì sao?', right: 'ngắm vườn', wrong: ['cười vui', 'trời mưa'] },
    ],
  },
  {
    // 11, home
    sentences: [
      'Bà bỏ mũ vào giỏ sáng nay.',
      'Bà mang giỏ ra chợ cùng bé.',
      'Bé đội mũ vì trời nắng.',
    ],
    pictures: ['🧢', '🧺'],
    questions: [
      { ask: 'Bà bỏ gì vào giỏ?', right: 'mũ', wrong: ['khăn', 'bánh'] },
      { ask: 'Bà mang giỏ cùng ai?', right: 'bé', wrong: ['bà', 'cô'] },
      { ask: 'Bé đội mũ vì sao?', right: 'trời nắng', wrong: ['mang giỏ', 'mưa to'] },
    ],
  },
  {
    sentences: [
      'Tú rửa rau ở bếp buổi trưa.',
      'Hà rửa rau cùng Tú rất sạch.',
      'Tối nay Bình nấu canh rất ngon.',
    ],
    questions: [
      { ask: 'Tú rửa rau khi nào?', right: 'buổi trưa', wrong: ['tối nay', 'sáng qua'] },
      { ask: 'Tú rửa rau cùng ai?', right: 'Hà', wrong: ['Bình', 'cả nhà'] },
      { ask: 'Canh ngon do ai nấu?', right: 'Bình', wrong: ['bạn ấy', 'Hà'] },
    ],
  },
  {
    // 13, home
    sentences: [
      'Mẹ lấy đĩa trong tủ ra.',
      'Mẹ bày bánh lên đĩa trên bàn.',
      'Bánh thơm ngon, bé cười cảm ơn mẹ.',
    ],
    pictures: ['🍽️', '🗄️'],
    questions: [
      { ask: 'Mẹ lấy đĩa ở đâu?', right: 'tủ', wrong: ['bàn', 'sân trường'] },
      { ask: 'Mẹ bày gì lên đĩa?', right: 'bánh', wrong: ['đĩa', 'cơm'] },
      { ask: 'Bánh thế nào?', right: 'thơm ngon', wrong: ['rất cay', 'rất mặn'] },
    ],
  },
  {
    // 14, home
    sentences: [
      'Sáng nay bố treo mũ ở hiên nhà.',
      'Bố vào phòng uống nước mát.',
      'Chiều nay bố đội mũ ra vườn.',
    ],
    pictures: ['🧢', '🏠'],
    questions: [
      { ask: 'Bố treo mũ ở đâu?', right: 'hiên nhà', wrong: ['phòng', 'sân'] },
      { ask: 'Bố vào phòng làm gì?', right: 'uống nước', wrong: ['treo mũ', 'đội mũ'] },
      { ask: 'Bố đội mũ khi nào?', right: 'chiều nay', wrong: ['sáng nay', 'hôm qua'] },
    ],
  },
  {
    sentences: [
      'Mẹ gói bánh ở bếp tối nay.',
      'Mẹ gói bánh chưng rất khéo.',
      'Sáng mai Tú ăn bánh rất thơm.',
    ],
    questions: [
      { ask: 'Mẹ gói bánh khi nào?', right: 'tối nay', wrong: ['sáng mai', 'trưa mai'] },
      { ask: 'Mẹ gói bánh gì?', right: 'bánh chưng', wrong: ['bánh mì', 'bánh kem'] },
      { ask: 'Bánh Tú ăn thế nào?', right: 'rất thơm', wrong: ['rất khéo', 'rất mặn'] },
    ],
  },
  {
    sentences: [
      'Bố sửa đèn ở sân chiều nay.',
      'Bố thay bóng đèn rất cẩn thận.',
      'Tối nay đèn sáng khắp phòng.',
    ],
    questions: [
      { ask: 'Bố sửa gì chiều nay?', right: 'đèn', wrong: ['quạt', 'xe'] },
      { ask: 'Bố sửa đèn ở đâu?', right: 'sân', wrong: ['phòng', 'chợ'] },
      { ask: 'Đèn sáng thế nào?', right: 'khắp phòng', wrong: ['ở sân', 'khắp vườn'] },
    ],
  },
];
