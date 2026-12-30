// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_FOURTH: readonly LongPassage[] = [
  {
    sentences: [
      'Trong rừng sâu, cây cao che nắng.',
      'Hai con sóc nhảy qua cành cây.',
      'Sóc ôm hạt dẻ ăn ngon lành.',
    ],
    about: { right: 'sóc trong rừng sâu', wrong: ['hai con sóc', 'hạt dẻ'] },
    says: { right: 'Hai con sóc nhảy qua cành.', wrong: 'Ba con sóc nhảy qua cành.' },
    gap: { word: 'ôm', wrong: ['ốm', 'ộm'] },
  },
  {
    sentences: [
      'Đầu thu, hoa cúc nở vàng.',
      'Sáu con ong bay quanh hoa cúc.',
      'Ong hút mật ngọt buổi sáng.',
      'Chiều mát, ong bay về tổ.',
    ],
    about: { right: 'ong quanh hoa cúc', wrong: ['sáu con ong', 'đầu thu'] },
    says: { right: 'Sáu con ong bay quanh hoa.', wrong: 'Năm con ong bay quanh hoa.' },
    gap: { word: 'mật', wrong: ['mắt', 'mặt'] },
  },
  {
    sentences: [
      'Mùa xuân về, chim én bay đầy trời.',
      'Bảy con én lượn quanh mái nhà.',
      'Én làm tổ dưới mái hiên.',
    ],
    about: { right: 'chim én mùa xuân', wrong: ['bảy con én', 'mái hiên'] },
    says: { right: 'Bảy con én lượn quanh mái.', wrong: 'Sáu con én lượn quanh mái.' },
    gap: { word: 'lượn', wrong: ['lươn', 'lườn'] },
  },
  {
    sentences: [
      'Ao sen nở hoa hồng đầu hè.',
      'Tám con ếch ngồi quanh bờ ao.',
      'Ếch kêu vang lúc chập tối.',
      'Trăng lên, ao sen lặng yên.',
    ],
    about: { right: 'ếch quanh ao sen', wrong: ['tám con ếch', 'hoa hồng'] },
    says: { right: 'Tám con ếch ngồi quanh bờ.', wrong: 'Bảy con ếch ngồi quanh bờ.' },
    gap: { word: 'vang', wrong: ['vàng', 'vạng'] },
  },
  {
    sentences: [
      'Nắng xuân ấm khắp vườn hoa.',
      'Bốn con bướm bay quanh hoa.',
      'Bướm đậu trên cánh hoa thơm.',
    ],
    about: { right: 'bướm quanh vườn hoa', wrong: ['bốn con bướm', 'cánh hoa thơm'] },
    says: { right: 'Bốn con bướm bay trong vườn.', wrong: 'Ba con bướm bay trong vườn.' },
    gap: { word: 'thơm', wrong: ['thóm', 'thợm'] },
  },
  {
    sentences: [
      'Chiều thu, lúa chín vàng óng.',
      'Hai con trâu gặm cỏ bên ruộng.',
      'Chim sẻ đậu trên lưng trâu.',
      'Tối xuống, trâu về chuồng.',
    ],
    about: { right: 'trâu bên ruộng lúa', wrong: ['hai con trâu', 'chim sẻ'] },
    says: { right: 'Hai con trâu gặm cỏ gần ruộng.', wrong: 'Ba con trâu gặm cỏ gần ruộng.' },
    gap: { word: 'óng', wrong: ['ông', 'ỏng'] },
  },
  {
    sentences: [
      'Đêm hè, trăng sáng trên sân.',
      'Chín con đom đóm bay quanh vườn.',
      'Đom đóm nhấp nháy trong tối.',
    ],
    about: { right: 'đêm hè trăng sáng', wrong: ['chín con đom đóm', 'trên sân'] },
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
    about: { right: 'sương phủ sườn núi', wrong: ['năm cây thông', 'cành thông'] },
    says: { right: 'Có năm cây thông trên núi.', wrong: 'Có bốn cây thông trên núi.' },
    gap: { word: 'tan', wrong: ['ban', 'man'] },
  },
];
