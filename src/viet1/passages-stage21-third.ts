// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_THIRD: readonly LongPassage[] = [
  {
    sentences: [
      'Mẹ bỏ vở vào ba lô cho Lan.',
      'Lan đeo ba lô đến lớp học.',
      'Cô mở vở, khen chữ Lan đẹp.',
    ],
    pictures: ['📓', '🎒'],
    questions: [
      { ask: 'Ai bỏ vở vào ba lô?', right: 'mẹ', wrong: ['Lan', 'cô'] },
      { ask: 'Lan đeo ba lô đi đâu?', right: 'đến lớp', wrong: ['ra chợ', 'về nhà'] },
      { ask: 'Vì sao cô khen Lan?', right: 'chữ đẹp', wrong: ['hát hay', 'đến sớm'] },
    ],
  },
  {
    sentences: [
      'Thầy kê ghế cạnh tủ sách.',
      'Thầy mở tủ sách lấy sách cho Bình.',
      'Bình đọc sách, cảm ơn thầy.',
    ],
    pictures: ['🪑', '🗄️'],
    questions: [
      {
        ask: 'Thầy kê ghế ở đâu?',
        right: 'cạnh tủ sách',
        wrong: ['cạnh cửa sổ', 'giữa sân trường'],
      },
      { ask: 'Thầy mở tủ làm gì?', right: 'lấy sách', wrong: ['kê ghế', 'cất vở'] },
      {
        ask: 'Vì sao Bình cảm ơn thầy?',
        right: 'có sách đọc',
        wrong: ['có ghế mới', 'có bánh ngon'],
      },
    ],
  },
  {
    sentences: [
      'Thầy chép chữ lên bảng sáng nay.',
      'Nam đọc to, rất rõ.',
      'Cả lớp đọc theo rất đều.',
    ],
    questions: [
      { ask: 'Thầy chép chữ khi nào?', right: 'sáng nay', wrong: ['trưa nay', 'hôm qua'] },
      { ask: 'Nam đọc thế nào?', right: 'rất rõ', wrong: ['rất nhỏ', 'rất đều'] },
      { ask: 'Ai đọc theo Nam?', right: 'cả lớp', wrong: ['thầy', 'bạn Hà'] },
    ],
  },
  {
    sentences: [
      'Trưa nay Chi cầm thìa vào lớp.',
      'Nam đứng ở cửa chờ Chi.',
      'Ăn xong, hai bạn rửa thìa rất sạch.',
    ],
    pictures: ['🥄', '🚪'],
    questions: [
      { ask: 'Ai cầm thìa vào lớp?', right: 'Chi', wrong: ['Nam', 'cô'] },
      { ask: 'Nam đứng chờ ở đâu?', right: 'ở cửa', wrong: ['ở sân', 'ở cổng'] },
      { ask: 'Hai bạn rửa thìa thế nào?', right: 'rất sạch', wrong: ['rất ồn', 'rất chậm'] },
    ],
  },
  {
    sentences: [
      'Sáng nay Tú cất mũ vào ba lô.',
      'Tú đeo ba lô vào lớp học.',
      'Giờ chơi, Tú đội mũ ra sân.',
    ],
    pictures: ['🧢', '🎒'],
    questions: [
      { ask: 'Tú cất mũ khi nào?', right: 'sáng nay', wrong: ['giờ chơi', 'trưa qua'] },
      { ask: 'Tú đeo ba lô đi đâu?', right: 'vào lớp', wrong: ['ra sân', 'ra cổng'] },
      { ask: 'Tú đội mũ khi nào?', right: 'giờ chơi', wrong: ['sáng nay', 'giờ học'] },
    ],
  },
  {
    sentences: [
      'Giờ chơi, cả lớp ra sân trường.',
      'Nam đá bóng cùng Bình.',
      'Bóng lăn rất nhanh tới gốc cây.',
    ],
    questions: [
      { ask: 'Nam đá bóng ở đâu?', right: 'sân trường', wrong: ['gốc cây', 'vườn hoa'] },
      { ask: 'Nam đá bóng cùng ai?', right: 'Bình', wrong: ['Tú', 'Hà'] },
      { ask: 'Bóng lăn thế nào?', right: 'rất nhanh', wrong: ['rất chậm', 'rất yếu'] },
    ],
  },
  {
    sentences: [
      'Cô xếp vở của lớp vào giỏ.',
      'Hà mang giỏ đến góc lớp.',
      'Cả lớp lấy vở chép bài rất chăm.',
    ],
    pictures: ['📓', '🧺'],
    questions: [
      { ask: 'Ai xếp vở của lớp?', right: 'cô', wrong: ['Hà', 'thầy'] },
      { ask: 'Hà mang giỏ đến đâu?', right: 'góc lớp', wrong: ['sân trường', 'thư viện'] },
      { ask: 'Cả lớp lấy vở làm gì?', right: 'chép bài', wrong: ['mang giỏ', 'vẽ tranh'] },
    ],
  },
  {
    sentences: ['Trưa nay mẹ dọn đĩa ra bàn.', 'Bé ra cửa đón bố về.', 'Ba người ăn cơm rất vui.'],
    pictures: ['🍽️', '🚪'],
    questions: [
      { ask: 'Ai dọn đĩa ra bàn?', right: 'mẹ', wrong: ['bé', 'bố'] },
      { ask: 'Bé ra cửa đón ai?', right: 'bố', wrong: ['mẹ', 'ông'] },
      { ask: 'Ba người ăn cơm thế nào?', right: 'rất vui', wrong: ['rất buồn', 'rất lâu'] },
    ],
  },
];
