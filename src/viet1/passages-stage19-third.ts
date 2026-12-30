// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_THIRD: readonly Passage[] = [
  {
    sentences: ['Thu về, lá vàng rơi đầy sân.', 'Lan nhặt lá ép vào vở.'],
    questions: [
      { ask: 'Lan nhặt cái gì?', right: 'lá vàng', wrong: ['vở', 'hoa đỏ'] },
      { ask: 'Lan ép lá vào đâu?', right: 'vở', wrong: ['sân', 'túi'] },
    ],
    says: { right: 'Mùa thu, sân đầy lá vàng.', wrong: 'Mùa thu, sân không có lá.' },
  },
  {
    sentences: ['Cầu vồng bắc ngang qua núi.', 'Bé đếm được đủ bảy màu.'],
    pictures: ['🌈', '⛰️'],
    questions: [
      { ask: 'Cái gì bắc qua núi?', right: 'cầu vồng', wrong: ['cầu tre', 'đám mây'] },
      { ask: 'Cầu vồng có mấy màu?', right: 'bảy màu', wrong: ['một màu', 'ba màu'] },
    ],
    says: { right: 'Cầu vồng có rất nhiều màu.', wrong: 'Cầu vồng chỉ có một màu.' },
  },
  {
    sentences: ['Rổ xoài chín vàng để giữa sân.', 'Đàn chim rủ nhau đến mổ.'],
    pictures: ['🐦', '🥭'],
    questions: [
      { ask: 'Cái gì để giữa sân?', right: 'rổ xoài', wrong: ['đàn chim', 'ghế đá'] },
      {
        ask: 'Vì sao chim rủ nhau đến?',
        right: 'xoài chín vàng',
        wrong: ['xoài còn xanh', 'sân có mèo'],
      },
    ],
    says: { right: 'Chim thích ăn xoài chín.', wrong: 'Chim thích ăn xoài xanh.' },
  },
  {
    sentences: ['Nắng sớm, chim hót trên mái nhà.', 'Bé tỉnh giấc, mở cửa ngắm chim.'],
    pictures: ['🐦', '🏠'],
    questions: [
      { ask: 'Chim hót ở đâu?', right: 'trên mái nhà', wrong: ['bên cửa sổ', 'trên cành cây'] },
      { ask: 'Bé mở cửa làm gì?', right: 'ngắm chim', wrong: ['đuổi chim', 'quét nhà'] },
    ],
    says: { right: 'Bé dậy lúc trời vừa sáng.', wrong: 'Bé dậy lúc trời đã tối.' },
  },
  {
    sentences: ['Chim tha cỏ khô lên cành cây.', 'Nó làm tổ cho đàn con.'],
    pictures: ['🐦', '🌳'],
    questions: [
      { ask: 'Chim tha gì lên cây?', right: 'cỏ khô', wrong: ['đàn con', 'hạt thóc'] },
      { ask: 'Chim làm tổ cho ai?', right: 'đàn con', wrong: ['đàn gà', 'đàn ong'] },
    ],
    says: { right: 'Tổ chim làm bằng cỏ khô.', wrong: 'Tổ chim làm bằng đất.' },
  },
  {
    sentences: ['Ong làm tổ trên cây cao.', 'Bé đứng xa, sợ ong đốt.'],
    pictures: ['🐝', '🌳'],
    questions: [
      { ask: 'Con gì làm tổ trên cây?', right: 'ong', wrong: ['chim', 'kiến'] },
      { ask: 'Vì sao bé đứng xa?', right: 'sợ ong đốt', wrong: ['sợ cây đổ', 'sợ trời mưa'] },
    ],
    says: { right: 'Tổ ong ở trên cây.', wrong: 'Tổ ong ở dưới đất.' },
  },
  {
    sentences: ['Nghe tiếng xe, cún chạy ra cổng.', 'Bố về, cún vẫy đuôi mừng.'],
    questions: [
      { ask: 'Ai về đến cổng?', right: 'bố', wrong: ['cún', 'bà'] },
      { ask: 'Vì sao cún vẫy đuôi?', right: 'bố về', wrong: ['bố đi', 'cún đói'] },
    ],
    says: { right: 'Cún mừng vì bố về.', wrong: 'Cún buồn vì bố đi.' },
  },
  {
    sentences: ['Đêm hè, đom đóm bay quanh ao.', 'Đuôi nó sáng như đèn nhỏ.'],
    questions: [
      { ask: 'Đuôi đom đóm sáng như gì?', right: 'đèn nhỏ', wrong: ['ao', 'mặt trời'] },
      { ask: 'Đom đóm bay khi nào?', right: 'đêm hè', wrong: ['trưa hè', 'sáng sớm'] },
    ],
    says: { right: 'Đom đóm sáng trong đêm.', wrong: 'Đom đóm sáng giữa trưa.' },
  },
  {
    sentences: ['Tàu hoả chạy qua cánh đồng.', 'Bé đứng xa vẫy tay chào.'],
    pictures: ['🚂', '👶'],
    questions: [
      { ask: 'Bé vẫy tay chào cái gì?', right: 'tàu hoả', wrong: ['cánh đồng', 'đàn cò'] },
      { ask: 'Bé chào thế nào?', right: 'vẫy tay', wrong: ['cúi đầu', 'hô to'] },
    ],
    says: { right: 'Bé đứng xa nhìn tàu chạy.', wrong: 'Bé ngồi trên tàu hoả.' },
  },
  {
    sentences: ['Sóng biển xô bờ, xoá dấu chân.', 'Bé lại chạy in dấu mới.'],
    pictures: ['🌊', '👶'],
    questions: [
      { ask: 'Cái gì xoá dấu chân?', right: 'sóng biển', wrong: ['bờ', 'gió'] },
      { ask: 'Dấu chân mất, bé làm gì?', right: 'in dấu mới', wrong: ['ngồi khóc', 'đi về nhà'] },
    ],
    says: { right: 'Bé chơi ở nơi có sóng.', wrong: 'Bé chơi ở nơi có núi.' },
  },
];
