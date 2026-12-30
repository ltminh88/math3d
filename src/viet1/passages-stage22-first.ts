// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_FIRST: readonly LongPassage[] = [
  {
    sentences: [
      'Chiều nay mưa rơi trên vườn.',
      'Ba chiếc lá hứng đầy nước mưa.',
      'Mưa tạnh, lá sáng dưới nắng.',
    ],
    pictures: ['🌧️', '🍃'],
    about: { right: 'mưa chiều nay', wrong: ['ba chiếc lá', 'gió chiều nay'] },
    says: { right: 'Mưa rơi vào chiều nay.', wrong: 'Mưa rơi vào sáng nay.' },
    gap: { word: 'vườn', wrong: ['vượn', 'vươn'] },
  },
  {
    sentences: [
      'Mưa sớm thấm ướt ruộng ngô.',
      'Năm cây ngô non đứng thẳng.',
      'Nước mưa đọng ở chân cây.',
      'Trưa đến, ruộng ngô xanh mát.',
    ],
    pictures: ['🌧️', '🌽'],
    about: { right: 'ruộng ngô sau mưa', wrong: ['nước ở chân cây', 'gió qua ruộng lúa'] },
    says: { right: 'Có năm cây ngô non.', wrong: 'Có bốn cây ngô non.' },
    gap: { word: 'thấm', wrong: ['thẩm', 'thâm'] },
  },
  {
    sentences: [
      'Mưa xuân rơi nhẹ trên giàn nho.',
      'Bốn chùm nho nhỏ đung đưa.',
      'Sau mưa, nho bóng lên dưới nắng.',
    ],
    pictures: ['🌧️', '🍇'],
    about: { right: 'mưa trên giàn nho', wrong: ['nho bóng dưới nắng', 'chim trên giàn nho'] },
    says: { right: 'Có bốn chùm nho nhỏ.', wrong: 'Có bốn chùm nho to.' },
    gap: { word: 'giàn', wrong: ['gián', 'gian'] },
  },
  {
    sentences: [
      'Mùa hè đến, mưa rơi đầy vườn.',
      'Hai cây cà chua xanh tốt lên.',
      'Quả cà chua đỏ dần sau mưa.',
      'Bé đếm được sáu quả chín.',
    ],
    pictures: ['🌧️', '🍅'],
    about: { right: 'cà chua sau mưa', wrong: ['bé đếm sáu quả', 'dưa hấu sau mưa'] },
    says: { right: 'Bé đếm sáu quả chín.', wrong: 'Bé đếm năm quả chín.' },
    gap: { word: 'đếm', wrong: ['đêm', 'đệm'] },
  },
  {
    sentences: [
      'Gió sớm thổi qua sân nhà.',
      'Bảy chiếc lá khô bay vòng vòng.',
      'Gió ngừng, lá nằm yên bên thềm.',
    ],
    pictures: ['🌬️', '🍃'],
    about: { right: 'gió thổi lá khô', wrong: ['lá nằm bên thềm', 'mưa rơi trên sân'] },
    says: { right: 'Bảy chiếc lá khô bay.', wrong: 'Bảy chiếc lá non bay.' },
    gap: { word: 'thềm', wrong: ['thêm', 'thèm'] },
  },
  {
    sentences: [
      'Gió thu lùa qua ruộng ngô.',
      'Tám cây ngô nghiêng theo gió.',
      'Ngô xào xạc cả buổi chiều.',
      'Gió nhẹ dần khi trời tối.',
    ],
    pictures: ['🌬️', '🌽'],
    about: { right: 'gió qua ruộng ngô', wrong: ['tám cây ngô nghiêng', 'mưa trên ruộng lúa'] },
    says: { right: 'Có tám cây ngô nghiêng.', wrong: 'Có bảy cây ngô nghiêng.' },
    gap: { word: 'lùa', wrong: ['lúa', 'lụa'] },
  },
  {
    sentences: [
      'Gió sớm lay giàn nho trước sân.',
      'Ba chùm nho đung đưa nhẹ.',
      'Trưa nắng lên, gió đã ngừng.',
    ],
    pictures: ['🌬️', '🍇'],
    about: { right: 'gió lay giàn nho', wrong: ['nắng lên buổi trưa', 'bé hái chùm nho'] },
    says: { right: 'Ba chùm nho đung đưa.', wrong: 'Ba chùm nho nằm yên.' },
    gap: { word: 'lay', wrong: ['tay', 'may'] },
  },
  {
    sentences: [
      'Gió lạnh đầu đông thổi qua vườn.',
      'Ba cây cà chua nghiêng ngả.',
      'Quả cà chua đỏ bóng lên.',
      'Chiều tối, gió lạnh nhẹ dần.',
    ],
    pictures: ['🌬️', '🍅'],
    about: { right: 'cà chua trong gió', wrong: ['gió nhẹ lúc tối', 'cà chua trong bếp'] },
    says: { right: 'Có ba cây cà chua.', wrong: 'Quả cà chua còn xanh.' },
    gap: { word: 'bóng', wrong: ['bông', 'bỏng'] },
  },
];
