// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_FIRST: readonly LongPassage[] = [
  {
    sentences: [
      'Bé kê ghế ở sân sáng nay.',
      'Bà ngồi ghế trước nhà uống trà.',
      'Trà rất thơm, bà cười vui.',
    ],
    pictures: ['🪑', '🏠'],
    questions: [
      { ask: 'Ai kê ghế sáng nay?', right: 'bé', wrong: ['bà', 'chị'] },
      { ask: 'Bà ngồi uống trà ở đâu?', right: 'trước nhà', wrong: ['trong bếp', 'ngoài vườn'] },
      { ask: 'Trà thế nào?', right: 'rất thơm', wrong: ['rất đắng', 'rất nhạt'] },
    ],
  },
  {
    sentences: [
      'Chiều nay mẹ xếp đĩa vào giỏ.',
      'Lan mang giỏ ra vườn cùng bé.',
      'Bánh trên đĩa thơm, bé ăn ngon.',
    ],
    pictures: ['🍽️', '🧺'],
    questions: [
      { ask: 'Ai xếp đĩa vào giỏ?', right: 'mẹ', wrong: ['Lan', 'chú'] },
      { ask: 'Lan mang giỏ đi đâu?', right: 'ra vườn', wrong: ['ra sân', 'ra chợ'] },
      { ask: 'Ai ăn bánh ngon?', right: 'bé', wrong: ['mẹ', 'chị'] },
    ],
  },
  {
    sentences: [
      'Sáng sớm, ông ra sân đi bộ.',
      'Chi mang nước ra cho ông.',
      'Ông khát, uống liền hai cốc.',
    ],
    questions: [
      { ask: 'Ai đi bộ ở sân?', right: 'ông', wrong: ['Chi', 'chú'] },
      { ask: 'Chi mang gì ra sân?', right: 'nước', wrong: ['bánh', 'ghế'] },
      { ask: 'Vì sao ông uống hai cốc?', right: 'ông khát', wrong: ['ông đói', 'trời mưa'] },
    ],
  },
  {
    sentences: [
      'Buổi tối, Lan mở vở ở nhà.',
      'Lan chép bài chăm chỉ bên bố.',
      'Hôm sau, mẹ xem vở, khen Lan.',
    ],
    pictures: ['📓', '🏠'],
    questions: [
      { ask: 'Lan mở vở khi nào?', right: 'buổi tối', wrong: ['hôm sau', 'buổi trưa'] },
      { ask: 'Ai ngồi bên Lan?', right: 'bố', wrong: ['mẹ', 'anh'] },
      { ask: 'Vì sao mẹ khen Lan?', right: 'Lan chăm chỉ', wrong: ['Lan hát hay', 'Lan nấu cơm'] },
    ],
  },
  {
    sentences: [
      'Bé lấy thìa trong tủ sáng nay.',
      'Bé ngồi cạnh bà ăn cháo.',
      'Ăn xong, mẹ rửa thìa giúp bé.',
    ],
    pictures: ['🥄', '🗄️'],
    questions: [
      { ask: 'Bé lấy thìa ở đâu?', right: 'trong tủ', wrong: ['trên bàn', 'trong giỏ'] },
      { ask: 'Ai ngồi cạnh bé?', right: 'bà', wrong: ['mẹ', 'chị'] },
      { ask: 'Mẹ rửa thìa khi nào?', right: 'ăn xong', wrong: ['đang ăn', 'chưa ăn'] },
    ],
  },
  {
    sentences: [
      'Trưa nay chú sửa quạt ở sân.',
      'Hà đưa khăn cho chú lau tay.',
      'Chiều nay quạt chạy, gió mát.',
    ],
    questions: [
      { ask: 'Chú sửa quạt khi nào?', right: 'trưa nay', wrong: ['chiều nay', 'sáng nay'] },
      { ask: 'Ai đưa khăn cho chú?', right: 'Hà', wrong: ['Nam', 'Chi'] },
      { ask: 'Vì sao có gió mát?', right: 'quạt chạy', wrong: ['trời mưa', 'mở cửa sổ'] },
    ],
  },
  {
    sentences: [
      'Chiều nay Nam đội mũ ra cửa.',
      'Nam chạy ra sân chơi bóng.',
      'Trời nắng nên Nam vẫn đội mũ.',
    ],
    pictures: ['🧢', '🚪'],
    questions: [
      { ask: 'Nam đội mũ khi nào?', right: 'chiều nay', wrong: ['sáng nay', 'tối qua'] },
      { ask: 'Nam chơi bóng ở đâu?', right: 'sân', wrong: ['cửa', 'vườn'] },
      { ask: 'Vì sao Nam đội mũ?', right: 'trời nắng', wrong: ['trời mưa', 'trời lạnh'] },
    ],
  },
  {
    sentences: [
      'Tối nay cả nhà ăn cơm sớm.',
      'Mẹ bày đĩa cá thơm lên bàn.',
      'Ăn xong, bé rửa đĩa giúp mẹ.',
    ],
    pictures: ['🍽️', '🏠'],
    questions: [
      { ask: 'Cả nhà ăn cơm khi nào?', right: 'tối nay', wrong: ['trưa nay', 'hôm qua'] },
      { ask: 'Ai bày đĩa cá lên bàn?', right: 'mẹ', wrong: ['bé', 'anh'] },
      { ask: 'Bé rửa đĩa khi nào?', right: 'ăn xong', wrong: ['đang ăn', 'chưa ăn'] },
    ],
  },
];
