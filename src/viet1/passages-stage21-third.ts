// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_THIRD: readonly LongPassage[] = [
  {
    // 17, school
    sentences: [
      'Lan bỏ vở vào ba lô sáng nay.',
      'Lan đeo ba lô đến lớp học.',
      'Cô mở vở, khen chữ Lan đẹp.',
    ],
    pictures: ['📓', '🎒'],
    questions: [
      { ask: 'Vở được bỏ vào ba lô khi nào?', right: 'sáng nay', wrong: ['trưa nay', 'chiều qua'] },
      { ask: 'Ai đeo ba lô đến lớp?', right: 'Lan', wrong: ['cô', 'Tú'] },
      { ask: 'Ai khen chữ Lan?', right: 'cô', wrong: ['Lan', 'thầy'] },
    ],
  },
  {
    // 18, school
    sentences: [
      'Thầy kê ghế cạnh tủ sách.',
      'Thầy mở tủ sách lấy sách cho Bình.',
      'Bình đọc sách, cảm ơn thầy.',
    ],
    pictures: ['🪑', '🗄️'],
    questions: [
      { ask: 'Ai kê ghế cạnh tủ sách?', right: 'thầy', wrong: ['Bình', 'cô'] },
      { ask: 'Thầy lấy sách cho ai?', right: 'Bình', wrong: ['thầy', 'Lan'] },
      { ask: 'Bình cảm ơn thầy vì sao?', right: 'được giúp', wrong: ['đọc sách', 'trời nắng'] },
    ],
  },
  {
    sentences: [
      'Thầy chép chữ lên bảng sáng nay.',
      'Nam đọc chữ to rất rõ.',
      'Cả lớp đọc theo rất đều.',
    ],
    questions: [
      { ask: 'Chữ trên bảng do ai chép?', right: 'thầy', wrong: ['Nam', 'bạn Lan'] },
      { ask: 'Nam đọc rõ vì sao?', right: 'đọc to', wrong: ['đọc nhỏ', 'đọc vội'] },
      { ask: 'Người đọc theo là ai?', right: 'cả lớp', wrong: ['thầy', 'mẹ'] },
    ],
  },
  {
    // 20, school
    sentences: [
      'Trưa nay Chi cầm thìa ra cửa lớp.',
      'Chi ngồi ăn cơm cùng bạn.',
      'Ăn xong, Chi rửa thìa rất sạch.',
    ],
    pictures: ['🥄', '🚪'],
    questions: [
      { ask: 'Chi cầm thìa khi nào?', right: 'trưa nay', wrong: ['buổi sáng', 'chiều nay'] },
      { ask: 'Chi ăn cơm cùng ai?', right: 'bạn', wrong: ['Chi', 'ông'] },
      { ask: 'Chi rửa thìa thế nào?', right: 'rất sạch', wrong: ['rất bẩn', 'rất dơ'] },
    ],
  },
  {
    // 21, school
    sentences: [
      'Sáng nay Tú cất mũ vào ba lô.',
      'Tú đeo ba lô vào lớp học.',
      'Giờ chơi, Tú đội mũ ra sân.',
    ],
    pictures: ['🧢', '🎒'],
    questions: [
      { ask: 'Tú cất mũ khi nào?', right: 'sáng nay', wrong: ['giờ chơi', 'trưa qua'] },
      { ask: 'Tú đeo ba lô ở đâu?', right: 'lớp học', wrong: ['sân', 'cổng'] },
      { ask: 'Tú đội mũ khi nào?', right: 'giờ chơi', wrong: ['sáng nay', 'tối qua'] },
    ],
  },
  {
    sentences: [
      'Giờ chơi cả lớp rời lớp học.',
      'Nam đá bóng ở sân trường cùng Bình.',
      'Bóng lăn rất nhanh đến Bình.',
    ],
    questions: [
      { ask: 'Bóng được đá ở đâu?', right: 'sân trường', wrong: ['lớp học', 'vườn hoa'] },
      { ask: 'Bóng do ai đá?', right: 'Nam', wrong: ['Bình', 'cả nhà'] },
      { ask: 'Bóng lăn thế nào?', right: 'rất nhanh', wrong: ['rất chậm', 'rất yếu'] },
    ],
  },
  {
    // 23, school
    sentences: [
      'Cô xếp vở của lớp vào giỏ.',
      'Hà mang giỏ đến góc lớp.',
      'Cả lớp lấy vở chép bài rất chăm.',
    ],
    pictures: ['📓', '🧺'],
    questions: [
      { ask: 'Cô xếp vở ở đâu?', right: 'giỏ', wrong: ['thư viện', 'bàn'] },
      { ask: 'Ai mang giỏ đến góc lớp?', right: 'Hà', wrong: ['bạn Nam', 'bạn Chi'] },
      { ask: 'Cả lớp lấy vở vì sao?', right: 'chép bài', wrong: ['xếp vở', 'mang giỏ'] },
    ],
  },
  {
    // 24, school
    sentences: [
      'Trưa nay mẹ mang đĩa đến cửa lớp.',
      'Bé nhận đĩa cơm, cảm ơn mẹ.',
      'Ăn xong, bé uống nước cùng bạn.',
    ],
    pictures: ['🍽️', '🚪'],
    questions: [
      { ask: 'Mẹ mang đĩa khi nào?', right: 'trưa nay', wrong: ['ăn xong', 'sáng qua'] },
      { ask: 'Bé nhận gì từ mẹ?', right: 'đĩa cơm', wrong: ['nước', 'bánh'] },
      { ask: 'Bé uống nước cùng ai?', right: 'bạn', wrong: ['bà', 'bố'] },
    ],
  },
];
