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
    about: { right: 'cá lượn quanh chiếc lá', wrong: ['ba con cá', 'mặt nước'] },
    says: { right: 'Có ba con cá trong ao.', wrong: 'Có hai con cá trong ao.' },
    gap: { word: 'rỉa', wrong: ['rìa', 'rịa'] },
  },
  {
    sentences: [
      'Ao nhỏ nằm cạnh ruộng ngô xanh.',
      'Bốn con cá bơi sát bờ ao.',
      'Ngô soi bóng mặt nước trong.',
      'Chiều về, cá lặn sâu hơn.',
    ],
    pictures: ['🐟', '🌽'],
    about: { right: 'cá trong ao cạnh ngô', wrong: ['bốn con cá', 'mặt nước trong'] },
    says: { right: 'Bốn con cá bơi sát bờ.', wrong: 'Ba con cá bơi sát bờ.' },
    gap: { word: 'sát', wrong: ['sạt', 'mát'] },
  },
  {
    sentences: [
      'Giàn nho rủ bóng xuống ao nhỏ.',
      'Năm con cá nấp dưới giàn nho.',
      'Trưa nắng, cá bơi trong bóng mát.',
    ],
    pictures: ['🐟', '🍇'],
    about: { right: 'cá dưới giàn nho', wrong: ['năm con cá', 'bóng mát'] },
    says: { right: 'Năm con cá nấp dưới giàn.', wrong: 'Bốn con cá nấp dưới giàn.' },
    gap: { word: 'rủ', wrong: ['tủ', 'mủ'] },
  },
  {
    sentences: [
      'Vườn cà chua nằm bên ao nhỏ.',
      'Sáu con cá bơi quanh bờ ao.',
      'Quả cà chua chín đỏ trên cây.',
      'Bé nhìn cá lúc chiều về.',
    ],
    pictures: ['🐟', '🍅'],
    about: { right: 'cá bên vườn cà chua', wrong: ['sáu con cá', 'quả cà chua'] },
    says: { right: 'Sáu con cá bơi quanh bờ.', wrong: 'Năm con cá bơi quanh bờ.' },
    gap: { word: 'nhìn', wrong: ['nhịn', 'nhín'] },
  },
  {
    sentences: [
      'Chiều nay, rùa bò chậm qua sân.',
      'Hai lá khô nằm trước mặt rùa.',
      'Rùa bước qua lá rồi đi tiếp.',
    ],
    pictures: ['🐢', '🍃'],
    about: { right: 'rùa bò qua lá khô', wrong: ['hai lá khô', 'đi tiếp'] },
    says: { right: 'Có hai chiếc lá khô.', wrong: 'Có một chiếc lá khô.' },
    gap: { word: 'chậm', wrong: ['châm', 'chấm'] },
  },
  {
    sentences: [
      'Rùa bò ra ruộng ngô lúc sớm.',
      'Ba cây ngô non cao hơn rùa.',
      'Rùa nấp dưới bóng cây ngô.',
      'Trưa nắng, rùa bò về bờ.',
    ],
    pictures: ['🐢', '🌽'],
    about: { right: 'rùa trong ruộng ngô', wrong: ['ba cây ngô', 'trưa nắng'] },
    says: { right: 'Ba cây ngô non rất cao.', wrong: 'Hai cây ngô non rất cao.' },
    gap: { word: 'nấp', wrong: ['nắp', 'nập'] },
  },
  {
    sentences: [
      'Giàn nho mát rượi sau nhà.',
      'Bốn con rùa nằm dưới giàn nho.',
      'Chiều về, rùa chậm rãi ra sân.',
    ],
    pictures: ['🐢', '🍇'],
    about: { right: 'rùa dưới giàn nho', wrong: ['bốn con rùa', 'sau nhà'] },
    says: { right: 'Bốn con rùa nằm dưới giàn.', wrong: 'Ba con rùa nằm dưới giàn.' },
    gap: { word: 'rượi', wrong: ['rưới', 'rượu'] },
  },
  {
    sentences: [
      'Vườn cà chua xanh tốt đầu hè.',
      'Hai con rùa bò quanh gốc cây.',
      'Quả cà chua đỏ trên cành.',
      'Chiều mát, rùa nấp dưới cây.',
    ],
    pictures: ['🐢', '🍅'],
    about: { right: 'rùa trong vườn cà chua', wrong: ['hai con rùa', 'đầu hè'] },
    says: { right: 'Hai con rùa bò quanh gốc.', wrong: 'Ba con rùa bò quanh gốc.' },
    gap: { word: 'tốt', wrong: ['tột', 'mốt'] },
  },
];
