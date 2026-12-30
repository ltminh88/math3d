// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_FOURTH: readonly Passage[] = [
  {
    sentences: ['Mất điện, cả nhà thắp nến.', 'Ông kể chuyện cho cháu nghe.'],
    questions: [
      { ask: 'Cả nhà thắp cái gì?', right: 'nến', wrong: ['điện', 'bếp'] },
      { ask: 'Ông kể chuyện cho ai?', right: 'cháu', wrong: ['ông', 'cô'] },
    ],
    says: { right: 'Cả nhà ngồi bên ánh nến.', wrong: 'Cả nhà ngồi bên ánh trăng.' },
  },
  {
    sentences: ['Diều của Nam bay rất cao.', 'Nhìn lên, diều như chạm mây.'],
    pictures: ['☁️', '🪁'],
    questions: [
      { ask: 'Cái gì bay rất cao?', right: 'diều', wrong: ['mây', 'chim'] },
      {
        ask: 'Nhìn lên, diều thế nào?',
        right: 'như chạm mây',
        wrong: ['như chạm đất', 'như chạm nhà'],
      },
    ],
    says: { right: 'Diều của Nam lên gần mây.', wrong: 'Diều của Nam rơi gần ao.' },
  },
  {
    sentences: ['Chiều về, khói bếp bay lên.', 'Bà nấu cơm cho cả nhà.'],
    pictures: ['👵', '🍚'],
    questions: [
      { ask: 'Cái gì bay lên?', right: 'khói bếp', wrong: ['cơm', 'cánh diều'] },
      { ask: 'Bà nấu cơm cho ai?', right: 'cả nhà', wrong: ['bà', 'khách'] },
    ],
    says: { right: 'Bà nấu cơm buổi chiều.', wrong: 'Bà nấu cơm buổi sáng.' },
  },
  {
    sentences: ['Nắng vàng, lúa chín khắp đồng.', 'Bác nông dân vui vẻ ra gặt.'],
    questions: [
      { ask: 'Cái gì chín khắp đồng?', right: 'lúa', wrong: ['nắng', 'ngô'] },
      { ask: 'Bác nông dân ra làm gì?', right: 'gặt lúa', wrong: ['cấy lúa', 'thả diều'] },
    ],
    says: { right: 'Bác nông dân vui vì lúa chín.', wrong: 'Bác nông dân buồn vì lúa chín.' },
  },
  {
    sentences: ['Mặt ao phẳng như tấm gương.', 'Mây trôi cả dưới nước.'],
    questions: [
      { ask: 'Mặt ao giống cái gì?', right: 'tấm gương', wrong: ['mây', 'cái đĩa'] },
      { ask: 'Nhìn xuống ao thấy gì?', right: 'mây trôi', wrong: ['lá rơi', 'sóng xô'] },
    ],
    says: { right: 'Mặt ao lặng, soi thấy mây.', wrong: 'Mặt ao có sóng rất to.' },
  },
  {
    sentences: ['Nắng gắt, bà che ô đi chợ.', 'Bóng ô đi theo chân bà.'],
    pictures: ['👵', '☂️'],
    questions: [
      { ask: 'Cái gì đi theo chân bà?', right: 'bóng ô', wrong: ['chợ', 'đám mây'] },
      { ask: 'Vì sao bà che ô?', right: 'nắng gắt', wrong: ['mưa to', 'gió lạnh'] },
    ],
    says: { right: 'Bà đi chợ lúc trời nắng.', wrong: 'Bà đi chợ lúc trời mưa.' },
  },
  {
    sentences: ['Mưa xong, bắp cải xanh mướt.', 'Bà cắt một cây đem biếu cô giáo.'],
    pictures: ['👵', '🥬'],
    questions: [
      { ask: 'Cái gì xanh mướt?', right: 'bắp cải', wrong: ['mưa', 'cỏ'] },
      { ask: 'Bà biếu bắp cải cho ai?', right: 'cô giáo', wrong: ['bà', 'bác sĩ'] },
    ],
    says: { right: 'Mưa xuống, rau tươi tốt.', wrong: 'Mưa xuống, rau héo hết.' },
  },
  {
    sentences: ['Mèo nằm ngủ trên cành cây.', 'Lá rơi, nó giật mình tỉnh dậy.'],
    pictures: ['🐱', '🌳'],
    questions: [
      { ask: 'Cái gì rơi xuống?', right: 'lá', wrong: ['mèo', 'quả'] },
      { ask: 'Vì sao mèo tỉnh dậy?', right: 'lá rơi', wrong: ['mưa rơi', 'mèo đói'] },
    ],
    says: { right: 'Mèo tỉnh vì có lá rơi.', wrong: 'Mèo tỉnh vì có mưa rơi.' },
  },
  {
    sentences: ['Chợ sáng bày đủ loại quả.', 'Mẹ chọn mua xoài cho bé.'],
    pictures: ['👩', '🥭'],
    questions: [
      { ask: 'Mẹ mua quả gì?', right: 'xoài', wrong: ['chuối', 'cam'] },
      { ask: 'Mẹ mua xoài cho ai?', right: 'bé', wrong: ['mẹ', 'bố'] },
    ],
    says: { right: 'Mẹ đi chợ mua quả.', wrong: 'Mẹ đi chợ mua cá.' },
  },
  {
    sentences: ['Mẹ cắm hoa hồng vào lọ.', 'Đèn bật lên, cánh hoa đỏ rực.'],
    pictures: ['👩', '🌹'],
    questions: [
      { ask: 'Cái gì đỏ rực lên?', right: 'cánh hoa', wrong: ['lọ', 'mặt trời'] },
      { ask: 'Hoa đỏ rực khi nào?', right: 'đèn bật lên', wrong: ['mẹ cắm hoa', 'trời tối đen'] },
    ],
    says: { right: 'Đèn sáng làm hoa rực lên.', wrong: 'Đèn tắt làm hoa rực lên.' },
  },
];
