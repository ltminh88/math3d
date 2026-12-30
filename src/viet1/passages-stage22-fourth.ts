// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_FOURTH: readonly LongPassage[] = [
  {
    sentences: [
      'Trong rừng sâu, cây cao che nắng.',
      'Hai con sóc nhảy qua cành cây.',
      'Sóc ôm hạt dẻ ăn ngon lành.',
    ],
    about: { right: 'sóc trong rừng sâu', wrong: ['cây cao che nắng', 'thỏ trong rừng sâu'] },
    says: { right: 'Hai con sóc nhảy qua cành.', wrong: 'Hai con sóc ngủ trên cành.' },
    gap: { word: 'ôm', wrong: ['ốm', 'êm'] },
  },
  {
    sentences: [
      'Đầu thu, hoa cúc nở vàng.',
      'Sáu con ong bay quanh hoa cúc.',
      'Ong hút mật ngọt buổi sáng.',
      'Chiều mát, ong bay về tổ.',
    ],
    about: { right: 'ong quanh hoa cúc', wrong: ['ong bay về tổ', 'bướm quanh hoa cúc'] },
    says: { right: 'Sáu con ong bay quanh hoa.', wrong: 'Sáu con chim bay quanh hoa.' },
    gap: { word: 'nở', wrong: ['nơ', 'nợ'] },
  },
  {
    sentences: [
      'Mùa xuân về, chim én bay đầy trời.',
      'Bảy con én lượn quanh mái nhà.',
      'Én làm tổ dưới mái hiên.',
    ],
    about: { right: 'chim én mùa xuân', wrong: ['tổ dưới mái hiên', 'chim sẻ mùa đông'] },
    says: { right: 'Bảy con én lượn quanh mái.', wrong: 'Sáu con én lượn quanh mái.' },
    gap: { word: 'lượn', wrong: ['lươn', 'lườn'] },
  },
  {
    sentences: [
      'Đầu hè, sen hồng nở đầy ao.',
      'Tám con ếch ngồi quanh bờ ao.',
      'Ếch kêu vang lúc chập tối.',
      'Trăng lên, đàn ếch lặng yên.',
    ],
    about: { right: 'ếch quanh ao sen', wrong: ['sen hồng đầu hè', 'cá trong ao sen'] },
    says: { right: 'Tám con ếch ngồi quanh bờ.', wrong: 'Tám con ếch bơi quanh bờ.' },
    gap: { word: 'vang', wrong: ['vàng', 'vạng'] },
  },
  {
    sentences: [
      'Nắng xuân ấm khắp vườn hoa.',
      'Bốn con bướm bay quanh hoa.',
      'Bướm đậu trên cánh hoa thơm.',
    ],
    about: { right: 'bướm trong vườn hoa', wrong: ['nắng ấm mùa xuân', 'ong trong vườn hoa'] },
    says: { right: 'Bốn con bướm bay trong vườn.', wrong: 'Ba con bướm bay trong vườn.' },
    gap: { word: 'thơm', wrong: ['thêm', 'thảm'] },
  },
  {
    sentences: [
      'Chiều thu, lúa chín vàng óng.',
      'Hai con trâu gặm cỏ bên ruộng.',
      'Chim sẻ đậu trên lưng trâu.',
      'Tối xuống, trâu về nhà.',
    ],
    about: { right: 'trâu bên ruộng lúa', wrong: ['chim trên lưng trâu', 'ngựa bên ruộng lúa'] },
    says: { right: 'Hai con trâu gặm cỏ gần ruộng.', wrong: 'Hai con trâu gặm lúa gần ruộng.' },
    gap: { word: 'óng', wrong: ['ông', 'ỏng'] },
  },
  {
    sentences: [
      'Đêm hè, trăng sáng trên sân.',
      'Chín con đom đóm bay quanh vườn.',
      'Đom đóm nhấp nháy trong tối.',
    ],
    about: { right: 'đom đóm đêm hè', wrong: ['trăng sáng trên sân', 've kêu đêm hè'] },
    says: { right: 'Chín con đom đóm bay trong vườn.', wrong: 'Tám con đom đóm bay trong vườn.' },
    gap: { word: 'nháy', wrong: ['nhảy', 'nhạy'] },
  },
  {
    sentences: [
      'Sương phủ sườn núi đầu đông.',
      'Năm cây thông đứng trong sương.',
      'Chim nấp trên cành thông.',
      'Nắng lên, sương tan dần.',
    ],
    about: { right: 'sương trên sườn núi', wrong: ['chim trên cành thông', 'tuyết trên sườn núi'] },
    says: { right: 'Có năm cây thông trên núi.', wrong: 'Có năm cây dừa trên núi.' },
    gap: { word: 'tan', wrong: ['ban', 'man'] },
  },
];
