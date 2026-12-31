// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_SECOND: readonly LongPassage[] = [
  {
    sentences: [
      'Lan nhặt lá khô ở sân chiều nay.',
      'Tú mang giỏ tới giúp Lan.',
      'Giỏ đầy mà nhẹ vì lá khô.',
    ],
    questions: [
      { ask: 'Ai mang giỏ tới?', right: 'Tú', wrong: ['Lan', 'Hà'] },
      { ask: 'Lan nhặt lá ở đâu?', right: 'sân', wrong: ['vườn', 'chợ'] },
      { ask: 'Vì sao giỏ lá nhẹ?', right: 'lá khô', wrong: ['lá ướt', 'ít lá'] },
    ],
  },
  {
    sentences: [
      'Ông kê ghế cạnh cửa sổ.',
      'Buổi sáng ông ngồi ghế đọc sách.',
      'Buổi chiều, ông ngắm vườn cười vui.',
    ],
    pictures: ['🪑', '🚪'],
    questions: [
      { ask: 'Ông kê ghế ở đâu?', right: 'cạnh cửa sổ', wrong: ['cạnh tủ sách', 'ngoài vườn'] },
      { ask: 'Ông đọc sách khi nào?', right: 'buổi sáng', wrong: ['buổi chiều', 'buổi tối'] },
      { ask: 'Vì sao ông cười vui?', right: 'ngắm vườn', wrong: ['đọc sách', 'ăn bánh'] },
    ],
  },
  {
    sentences: [
      'Bé đội mũ ra chợ cùng bà.',
      'Bà mua cam, bỏ vào giỏ.',
      'Bé xách giỏ nhẹ, đi bên bà.',
    ],
    pictures: ['🧢', '🧺'],
    questions: [
      { ask: 'Ai đội mũ ra chợ?', right: 'bé', wrong: ['bà', 'chú'] },
      { ask: 'Bà mua gì ở chợ?', right: 'cam', wrong: ['mũ', 'cá'] },
      { ask: 'Vì sao bé xách được giỏ?', right: 'giỏ nhẹ', wrong: ['giỏ to', 'giỏ đẹp'] },
    ],
  },
  {
    sentences: [
      'Tú rửa rau ở bếp buổi trưa.',
      'Hà rửa rau cùng Tú rất sạch.',
      'Tối đến, mẹ nấu canh rau rất ngon.',
    ],
    questions: [
      { ask: 'Tú rửa rau khi nào?', right: 'buổi trưa', wrong: ['buổi sáng', 'tối đến'] },
      { ask: 'Ai rửa rau cùng Tú?', right: 'Hà', wrong: ['mẹ', 'Chi'] },
      { ask: 'Canh rau thế nào?', right: 'rất ngon', wrong: ['rất mặn', 'rất nhạt'] },
    ],
  },
  {
    sentences: [
      'Mẹ lấy đĩa trong tủ ra.',
      'Mẹ bày bánh lên đĩa trên bàn.',
      'Bánh thơm ngon, bé cười cảm ơn mẹ.',
    ],
    pictures: ['🍽️', '🗄️'],
    questions: [
      { ask: 'Mẹ lấy đĩa ở đâu?', right: 'trong tủ', wrong: ['trên bàn', 'trong giỏ'] },
      { ask: 'Mẹ bày gì lên đĩa?', right: 'bánh', wrong: ['cơm', 'cá'] },
      { ask: 'Ai cười cảm ơn mẹ?', right: 'bé', wrong: ['ông', 'anh'] },
    ],
  },
  {
    sentences: [
      'Sáng nay bố treo mũ ở hiên nhà.',
      'Bố vào phòng khách uống nước.',
      'Chiều nay bố đội mũ ra vườn.',
    ],
    pictures: ['🧢', '🏠'],
    questions: [
      { ask: 'Bố treo mũ ở đâu?', right: 'hiên nhà', wrong: ['phòng khách', 'vườn rau'] },
      { ask: 'Bố vào phòng khách làm gì?', right: 'uống nước', wrong: ['treo mũ', 'đọc sách'] },
      { ask: 'Bố đội mũ khi nào?', right: 'chiều nay', wrong: ['sáng nay', 'tối qua'] },
    ],
  },
  {
    sentences: [
      'Mẹ gói bánh ở bếp buổi tối.',
      'Mẹ gói bánh chưng rất khéo.',
      'Hôm sau, Tú ăn bánh rất ngon.',
    ],
    questions: [
      { ask: 'Mẹ gói bánh khi nào?', right: 'buổi tối', wrong: ['hôm sau', 'buổi sáng'] },
      { ask: 'Mẹ gói bánh gì?', right: 'bánh chưng', wrong: ['bánh mì', 'bánh kem'] },
      { ask: 'Tú ăn bánh thế nào?', right: 'rất ngon', wrong: ['rất khéo', 'rất vội'] },
    ],
  },
  {
    sentences: [
      'Sáng nay bố sửa đèn phòng khách.',
      'Chú đưa bóng đèn cho bố.',
      'Tối đến, đèn sáng khắp phòng.',
    ],
    questions: [
      { ask: 'Bố sửa đèn khi nào?', right: 'sáng nay', wrong: ['tối đến', 'hôm qua'] },
      { ask: 'Ai đưa bóng đèn cho bố?', right: 'chú', wrong: ['bà', 'cậu'] },
      { ask: 'Đèn sáng khi nào?', right: 'tối đến', wrong: ['sáng nay', 'trưa nay'] },
    ],
  },
];
