// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_FOURTH: readonly LongPassage[] = [
  {
    sentences: [
      'Giờ ra chơi Hà vào thư viện.',
      'Hà mượn sách tranh về mèo.',
      'Giờ học Chi xem sách ở bàn.',
    ],
    questions: [
      { ask: 'Hà mượn sách khi nào?', right: 'giờ ra chơi', wrong: ['giờ học', 'giờ ăn trưa'] },
      { ask: 'Sách được mượn ở đâu?', right: 'thư viện', wrong: ['ở bàn', 'sân trường'] },
      { ask: 'Sách ở bàn do ai xem?', right: 'Chi', wrong: ['Hà', 'cả lớp'] },
    ],
  },
  {
    // 26, school
    sentences: [
      'Ở lớp, Bình để ba lô cạnh ghế.',
      'Bình ngồi ghế chép bài rất chăm.',
      'Cô khen Bình vì bài đẹp.',
    ],
    pictures: ['🪑', '🎒'],
    questions: [
      { ask: 'Ai để ba lô cạnh ghế?', right: 'Bình', wrong: ['Tú', 'Chi'] },
      { ask: 'Bình ngồi ghế làm gì?', right: 'chép bài', wrong: ['khen Bình', 'đọc sách'] },
      { ask: 'Cô khen Bình vì sao?', right: 'bài đẹp', wrong: ['để ba lô', 'trời nắng'] },
    ],
  },
  {
    // 27, school
    sentences: [
      'Cô xếp thìa của lớp vào giỏ.',
      'Lan mang giỏ thìa đến bàn ăn.',
      'Cơm trưa thơm, cả lớp ăn ngon.',
    ],
    pictures: ['🥄', '🧺'],
    questions: [
      { ask: 'Cô xếp thìa ở đâu?', right: 'giỏ', wrong: ['bàn ăn', 'vườn hoa'] },
      { ask: 'Ai mang giỏ thìa đến bàn ăn?', right: 'Lan', wrong: ['Hà', 'Nam'] },
      { ask: 'Cả lớp ăn thế nào?', right: 'ngon', wrong: ['thơm', 'dở'] },
    ],
  },
  {
    sentences: [
      'Giờ mĩ thuật Tú vẽ cờ đỏ.',
      'Tú vẽ sóng biển màu xanh.',
      'Thầy khen tranh Tú rất đẹp.',
    ],
    questions: [
      { ask: 'Tú vẽ tranh khi nào?', right: 'giờ mĩ thuật', wrong: ['giờ âm nhạc', 'giờ ra chơi'] },
      { ask: 'Tú vẽ sóng màu gì?', right: 'màu xanh', wrong: ['đỏ', 'màu vàng'] },
      { ask: 'Tranh đẹp được ai khen?', right: 'thầy', wrong: ['Tú', 'bạn Nam'] },
    ],
  },
  {
    // 29, school
    sentences: [
      'Thầy lấy vở trong tủ sách.',
      'Thầy phát vở cho cả lớp.',
      'Cả lớp chép bài chăm, chữ đẹp.',
    ],
    pictures: ['📓', '🗄️'],
    questions: [
      { ask: 'Ai lấy vở trong tủ sách?', right: 'thầy', wrong: ['cả lớp', 'bạn Hà'] },
      { ask: 'Thầy phát vở cho ai?', right: 'cả lớp', wrong: ['bạn Lan', 'bạn Tú'] },
      { ask: 'Chữ cả lớp thế nào?', right: 'đẹp', wrong: ['chăm', 'mờ'] },
    ],
  },
  {
    // 30, school
    sentences: [
      'Ăn trưa xong, Nam cất thìa vào ba lô.',
      'Nam đeo ba lô ra sân chơi.',
      'Chiều nay mẹ rửa thìa ở bếp.',
    ],
    pictures: ['🥄', '🎒'],
    questions: [
      { ask: 'Nam cất thìa khi nào?', right: 'ăn trưa xong', wrong: ['chiều nay', 'tối mai'] },
      { ask: 'Nam đeo ba lô ở đâu?', right: 'sân', wrong: ['bếp', 'thư viện'] },
      { ask: 'Ai rửa thìa cho Nam?', right: 'mẹ', wrong: ['Nam', 'bạn Chi'] },
    ],
  },
  {
    sentences: [
      'Lan hát ở sân giờ âm nhạc.',
      'Bạn Bình gõ trống theo nhịp.',
      'Cả lớp vỗ tay rất đều.',
    ],
    questions: [
      { ask: 'Lan hát ở đâu?', right: 'sân', wrong: ['lớp', 'cổng'] },
      { ask: 'Trống do ai gõ theo nhịp?', right: 'Bình', wrong: ['Lan', 'mẹ'] },
      { ask: 'Cả lớp vỗ tay thế nào?', right: 'rất đều', wrong: ['rất rối', 'rất lệch'] },
    ],
  },
  {
    sentences: [
      'Cả lớp trồng cây ở sân buổi sáng.',
      'Thầy đào hố, bé đặt cây con.',
      'Cả lớp tưới cây rất chăm.',
    ],
    questions: [
      { ask: 'Cả lớp trồng cây khi nào?', right: 'buổi sáng', wrong: ['buổi chiều', 'tối nay'] },
      { ask: 'Hố do ai đào?', right: 'thầy', wrong: ['bé', 'mẹ'] },
      { ask: 'Cả lớp tưới cây thế nào?', right: 'rất chăm', wrong: ['rất vội', 'rất ồn'] },
    ],
  },
];
