// Part of the home and school passages of stage 21; see passages-stage21.ts.
import type { LongPassage } from './long-passage';

export const STAGE21_FOURTH: readonly LongPassage[] = [
  {
    sentences: [
      'Giờ ra chơi Hà vào thư viện.',
      'Hà mượn sách tranh về mèo.',
      'Về lớp, Hà cho Chi xem cùng.',
    ],
    questions: [
      { ask: 'Ai mượn sách tranh?', right: 'Hà', wrong: ['Chi', 'Nam'] },
      { ask: 'Sách tranh vẽ con gì?', right: 'mèo', wrong: ['chó', 'cá'] },
      { ask: 'Hà cho ai xem sách cùng?', right: 'Chi', wrong: ['Bình', 'cô'] },
    ],
  },
  {
    sentences: [
      'Ở lớp, Bình để ba lô cạnh ghế.',
      'Tú và Bình chép bài rất chăm.',
      'Cô khen Bình vì bài đẹp.',
    ],
    pictures: ['🪑', '🎒'],
    questions: [
      { ask: 'Ai để ba lô cạnh ghế?', right: 'Bình', wrong: ['Tú', 'thầy'] },
      { ask: 'Hai bạn chép bài thế nào?', right: 'rất chăm', wrong: ['rất ồn', 'rất vội'] },
      { ask: 'Vì sao cô khen Bình?', right: 'bài đẹp', wrong: ['giúp bạn', 'đến sớm'] },
    ],
  },
  {
    sentences: [
      'Cô xếp thìa của lớp vào giỏ.',
      'Hà mang giỏ thìa đến bàn ăn.',
      'Cơm trưa thơm, cả lớp ăn rất ngon.',
    ],
    pictures: ['🥄', '🧺'],
    questions: [
      { ask: 'Ai xếp thìa vào giỏ?', right: 'cô', wrong: ['Hà', 'bạn Tú'] },
      { ask: 'Hà mang giỏ đến đâu?', right: 'bàn ăn', wrong: ['góc lớp', 'sân trường'] },
      { ask: 'Cả lớp ăn thế nào?', right: 'rất ngon', wrong: ['rất ít', 'rất chậm'] },
    ],
  },
  {
    sentences: [
      'Giờ mĩ thuật Tú vẽ cờ đỏ.',
      'Tú vẽ sóng biển màu xanh.',
      'Thầy khen tranh Tú rất đẹp.',
    ],
    questions: [
      { ask: 'Tú vẽ tranh khi nào?', right: 'giờ mĩ thuật', wrong: ['giờ âm nhạc', 'giờ ăn trưa'] },
      { ask: 'Tú vẽ sóng màu gì?', right: 'xanh', wrong: ['đỏ', 'vàng'] },
      { ask: 'Ai khen tranh của Tú?', right: 'thầy', wrong: ['cô', 'bố'] },
    ],
  },
  {
    sentences: [
      'Thầy lấy vở trong tủ sách.',
      'Thầy phát vở cho cả lớp.',
      'Cả lớp chép bài chăm, chữ đẹp.',
    ],
    pictures: ['📓', '🗄️'],
    questions: [
      { ask: 'Thầy lấy vở ở đâu?', right: 'trong tủ sách', wrong: ['trên bàn học', 'trong ba lô'] },
      { ask: 'Thầy phát vở cho ai?', right: 'cả lớp', wrong: ['bạn Hà', 'bạn Tú'] },
      { ask: 'Chữ trong vở thế nào?', right: 'đẹp', wrong: ['chăm', 'mờ'] },
    ],
  },
  {
    sentences: [
      'Ăn trưa xong, Nam cất thìa vào ba lô.',
      'Nam đeo ba lô ra sân chơi.',
      'Chiều nay mẹ rửa thìa ở bếp.',
    ],
    pictures: ['🥄', '🎒'],
    questions: [
      { ask: 'Nam cất thìa khi nào?', right: 'ăn trưa xong', wrong: ['đang ăn trưa', 'chiều nay'] },
      { ask: 'Nam đeo ba lô đi đâu?', right: 'ra sân', wrong: ['vào bếp', 'ra cổng'] },
      { ask: 'Ai rửa thìa ở bếp?', right: 'mẹ', wrong: ['Nam', 'chị'] },
    ],
  },
  {
    sentences: [
      'Lan hát ở sân giờ âm nhạc.',
      'Bạn Bình gõ trống theo nhịp.',
      'Cả lớp vỗ tay rất đều.',
    ],
    questions: [
      { ask: 'Ai hát ở sân?', right: 'Lan', wrong: ['Bình', 'cô'] },
      { ask: 'Ai gõ trống theo nhịp?', right: 'Bình', wrong: ['Lan', 'thầy'] },
      { ask: 'Cả lớp vỗ tay thế nào?', right: 'rất đều', wrong: ['rất rối', 'rất lệch'] },
    ],
  },
  {
    sentences: [
      'Buổi sáng, cả lớp trồng cây ở sân.',
      'Thầy đào hố, các bạn đặt cây.',
      'Cả lớp tưới cây rất chăm.',
    ],
    questions: [
      { ask: 'Cả lớp trồng cây khi nào?', right: 'buổi sáng', wrong: ['buổi chiều', 'buổi tối'] },
      { ask: 'Ai đào hố trồng cây?', right: 'thầy', wrong: ['các bạn', 'bố'] },
      { ask: 'Cả lớp tưới cây thế nào?', right: 'rất chăm', wrong: ['rất ít', 'rất ồn'] },
    ],
  },
];
