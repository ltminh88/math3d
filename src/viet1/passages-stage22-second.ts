// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_SECOND: readonly LongPassage[] = [
  {
    sentences: [
      'Sáng nay, ba con cá lượn quanh ao.',
      'Lá rơi xuống mặt nước.',
      'Cá rỉa nhẹ quanh chiếc lá ấy.',
    ],
    pictures: ['🐟', '🍃'],
    about: { right: 'cá bơi trong ao', wrong: ['lá rơi xuống nước', 'vịt bơi trong ao'] },
    says: { right: 'Có ba con cá trong ao.', wrong: 'Có hai con cá trong ao.' },
    gap: { word: 'rỉa', wrong: ['rìa', 'bìa'] },
  },
  {
    sentences: [
      'Ao nhỏ nằm cạnh ruộng ngô xanh.',
      'Bốn con cá bơi sát bờ ao.',
      'Ngô soi bóng xuống mặt nước.',
      'Chiều về, cá lặn sâu hơn.',
    ],
    pictures: ['🐟', '🌽'],
    about: { right: 'ao cạnh ruộng ngô', wrong: ['cá lặn sâu hơn', 'gà trong ruộng ngô'] },
    says: { right: 'Bốn con cá bơi sát bờ.', wrong: 'Bốn con cá bơi xa bờ.' },
    gap: { word: 'sát', wrong: ['sạt', 'mát'] },
  },
  {
    sentences: [
      'Giàn nho rủ bóng xuống ao nhỏ.',
      'Năm con cá nấp dưới giàn nho.',
      'Trưa nắng, cá bơi trong bóng mát.',
    ],
    pictures: ['🐟', '🍇'],
    about: { right: 'cá dưới giàn nho', wrong: ['trời nắng buổi trưa', 'vịt dưới giàn nho'] },
    says: { right: 'Năm con cá nấp dưới giàn.', wrong: 'Năm con gà nấp dưới giàn.' },
    gap: { word: 'rủ', wrong: ['tủ', 'củ'] },
  },
  {
    sentences: [
      'Vườn cà chua nằm bên ao nhỏ.',
      'Sáu con cá bơi quanh bờ ao.',
      'Quả cà chua chín đỏ trên cây.',
      'Bé nhìn cá lúc chiều về.',
    ],
    pictures: ['🐟', '🍅'],
    about: {
      right: 'ao bên vườn cà chua',
      wrong: ['bé nhìn cá lúc chiều', 'gà trong vườn cà chua'],
    },
    says: { right: 'Sáu con cá bơi quanh bờ.', wrong: 'Năm con cá bơi quanh bờ.' },
    gap: { word: 'nhìn', wrong: ['nhịn', 'nín'] },
  },
  {
    sentences: [
      'Chiều nay, rùa bò chậm qua sân.',
      'Hai lá khô nằm trước mặt rùa.',
      'Rùa bước qua lá rồi đi tiếp.',
    ],
    pictures: ['🐢', '🍃'],
    about: { right: 'rùa bò qua sân', wrong: ['hai chiếc lá khô', 'rùa bơi dưới ao'] },
    says: { right: 'Có hai chiếc lá khô.', wrong: 'Rùa bò nhanh qua sân.' },
    gap: { word: 'chậm', wrong: ['châm', 'chấm'] },
  },
  {
    sentences: [
      'Rùa bò ra ruộng ngô từ sớm.',
      'Ba cây ngô non cao hơn rùa.',
      'Rùa nấp dưới bóng cây ngô.',
      'Trưa nắng, rùa bò về ao.',
    ],
    pictures: ['🐢', '🌽'],
    about: { right: 'rùa trong ruộng ngô', wrong: ['rùa bò về ao', 'gà trong ruộng ngô'] },
    says: { right: 'Có ba cây ngô non.', wrong: 'Có hai cây ngô non.' },
    gap: { word: 'nấp', wrong: ['nắp', 'nập'] },
  },
  {
    sentences: [
      'Giàn nho mát rượi sau nhà.',
      'Bốn con rùa nằm dưới giàn nho.',
      'Chiều về, rùa bò chậm ra sân.',
    ],
    pictures: ['🐢', '🍇'],
    about: { right: 'rùa dưới giàn nho', wrong: ['rùa bò ra sân', 'mèo dưới giàn nho'] },
    says: { right: 'Bốn con rùa nằm dưới giàn.', wrong: 'Bốn con rùa nằm trên giàn.' },
    gap: { word: 'nằm', wrong: ['nấm', 'năm'] },
  },
  {
    sentences: [
      'Vườn cà chua xanh tốt đầu hè.',
      'Hai con rùa bò quanh gốc cây.',
      'Quả cà chua đỏ trên cành.',
      'Chiều mát, rùa nấp dưới cây.',
    ],
    pictures: ['🐢', '🍅'],
    about: {
      right: 'rùa trong vườn cà chua',
      wrong: ['quả cà chua trên cành', 'thỏ trong vườn cà chua'],
    },
    says: { right: 'Hai con rùa bò quanh gốc.', wrong: 'Ba con rùa bò quanh gốc.' },
    gap: { word: 'tốt', wrong: ['tột', 'mốt'] },
  },
];
