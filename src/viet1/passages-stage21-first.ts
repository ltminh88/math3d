// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_FIRST: readonly LongPassage[] = [
  {
    // 1, home
    sentences: [
      'Bé kê ghế ở sân sáng nay.',
      'Bà ngồi ghế trước nhà uống trà.',
      'Trà rất thơm, bà cười vui.',
    ],
    pictures: ['🪑', '🏠'],
    questions: [
      { ask: 'Bé kê ghế khi nào?', right: 'sáng nay', wrong: ['trưa nay', 'hôm qua'] },
      { ask: 'Ai ngồi ghế uống trà?', right: 'bà', wrong: ['bé', 'bố'] },
      { ask: 'Bà cười thế nào?', right: 'vui', wrong: ['buồn', 'giận'] },
    ],
  },
  {
    // 2, home
    sentences: [
      'Chiều nay mẹ xếp đĩa vào giỏ.',
      'Mẹ mang giỏ ra vườn cùng Lan.',
      'Bánh trên đĩa thơm, Lan ăn ngon.',
    ],
    pictures: ['🍽️', '🧺'],
    questions: [
      { ask: 'Mẹ xếp gì vào giỏ?', right: 'đĩa', wrong: ['bánh', 'khăn'] },
      { ask: 'Mẹ mang giỏ cùng ai?', right: 'Lan', wrong: ['bà', 'chú'] },
      { ask: 'Lan ăn thế nào?', right: 'ngon', wrong: ['thơm', 'dở'] },
    ],
  },
  {
    sentences: [
      'Ông ra sân đi bộ sáng sớm.',
      'Chi đi theo ông trong vườn.',
      'Trưa nay ông khát, uống trà mát.',
    ],
    questions: [
      { ask: 'Người ra sân đi bộ là ai?', right: 'ông', wrong: ['Chi', 'bạn Chi'] },
      { ask: 'Chi đi theo ông ở đâu?', right: 'vườn', wrong: ['sân', 'đường'] },
      { ask: 'Ông uống trà vì sao?', right: 'khát', wrong: ['đói bụng', 'buồn ngủ'] },
    ],
  },
  {
    // 4, home
    sentences: [
      'Tối nay Lan mở vở ở nhà.',
      'Lan chép bài chăm chỉ bên bố.',
      'Sáng mai mẹ xem vở, khen Lan.',
    ],
    pictures: ['📓', '🏠'],
    questions: [
      { ask: 'Lan mở vở khi nào?', right: 'tối nay', wrong: ['sáng mai', 'trưa mai'] },
      { ask: 'Ai ngồi bên Lan?', right: 'bố', wrong: ['ông', 'chú'] },
      { ask: 'Mẹ khen Lan vì sao?', right: 'chăm chỉ', wrong: ['mở vở', 'hát hay'] },
    ],
  },
  {
    // 5, home
    sentences: [
      'Bé lấy thìa trong tủ sáng nay.',
      'Bé ngồi ở bếp ăn cháo.',
      'Ăn xong, bé cất thìa vào tủ.',
    ],
    pictures: ['🥄', '🗄️'],
    questions: [
      { ask: 'Bé lấy thìa ở đâu?', right: 'tủ', wrong: ['cổng', 'vườn'] },
      { ask: 'Bé ăn gì ở bếp?', right: 'cháo', wrong: ['thìa', 'cơm'] },
      { ask: 'Bé cất thìa khi nào?', right: 'ăn xong', wrong: ['sáng nay', 'tối qua'] },
    ],
  },
  {
    sentences: [
      'Trưa nay chú sửa quạt ở sân.',
      'Hà đưa khăn cho chú lau tay.',
      'Chiều nay quạt chạy, gió mát.',
    ],
    questions: [
      { ask: 'Chú sửa quạt khi nào?', right: 'trưa nay', wrong: ['chiều mai', 'sáng mai'] },
      { ask: 'Khăn được đưa cho chú bởi ai?', right: 'Hà', wrong: ['ông', 'bạn Lan'] },
      { ask: 'Quạt mát vì sao?', right: 'quạt chạy', wrong: ['trời mưa', 'gió to'] },
    ],
  },
  {
    // 7, home
    sentences: [
      'Chiều nay Nam đội mũ ra cửa.',
      'Nam chạy ra sân chơi bóng.',
      'Trời nắng nên Nam vẫn đội mũ.',
    ],
    pictures: ['🧢', '🚪'],
    questions: [
      { ask: 'Nam đội mũ khi nào?', right: 'chiều nay', wrong: ['sáng qua', 'tối qua'] },
      { ask: 'Nam chơi bóng ở đâu?', right: 'sân', wrong: ['cửa', 'vườn'] },
      { ask: 'Nam đội mũ vì sao?', right: 'trời nắng', wrong: ['chơi bóng', 'trời mưa'] },
    ],
  },
  {
    // 8, home
    sentences: [
      'Tối nay cả nhà ăn cơm sớm.',
      'Mẹ bày đĩa cá thơm lên bàn.',
      'Ăn xong, bé rửa đĩa giúp mẹ.',
    ],
    pictures: ['🍽️', '🏠'],
    questions: [
      { ask: 'Cả nhà ăn cơm khi nào?', right: 'tối nay', wrong: ['chiều qua', 'trưa qua'] },
      { ask: 'Đĩa cá do ai bày?', right: 'mẹ', wrong: ['bé', 'bố'] },
      { ask: 'Bé rửa đĩa khi nào?', right: 'ăn xong', wrong: ['tối nay', 'ngày mai'] },
    ],
  },
];
