// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_SECOND: readonly Passage[] = [
  {
    sentences: ['Hoa đỏ nở bên sân.', 'Bướm vàng bay ngoài vườn.'],
    pictures: ['🌻', '🦋'],
    questions: [
      { ask: 'Cái gì nở bên sân?', right: 'hoa đỏ', wrong: ['bướm vàng', 'lá xanh'] },
      { ask: 'Bướm vàng bay ở đâu?', right: 'ngoài vườn', wrong: ['bên sân', 'trên cây'] },
    ],
    says: { right: 'Hoa nở, bướm bay ngoài vườn.', wrong: 'Hoa nở, ong bay ngoài vườn.' },
  },
  {
    sentences: ['Ong bay bên hoa thơm.', 'Chim hót trên cành cao.'],
    pictures: ['🐝', '🐦'],
    questions: [
      { ask: 'Ai bay bên hoa thơm?', right: 'ong', wrong: ['chim', 'bướm'] },
      { ask: 'Chim hót ở đâu?', right: 'trên cành cao', wrong: ['bên hoa thơm', 'dưới gốc cây'] },
    ],
    says: { right: 'Ong bay, chim hót trên cành.', wrong: 'Bướm bay, chim hót trên cành.' },
  },
  {
    sentences: ['Lá xanh che mát sân trường.', 'Bướm trắng bay ngoài vườn hoa.'],
    pictures: ['🍃', '🦋'],
    questions: [
      { ask: 'Cái gì che mát sân trường?', right: 'lá xanh', wrong: ['bướm trắng', 'hoa đỏ'] },
      { ask: 'Bướm trắng bay ở đâu?', right: 'ngoài vườn', wrong: ['sân trường', 'trên cây'] },
    ],
    says: { right: 'Bướm bay, lá che mát sân.', wrong: 'Bướm bay, lá che mát vườn.' },
  },
  {
    sentences: ['Mây trắng bay trên núi.', 'Gió mát thổi qua đồi xanh.'],
    pictures: ['☁️', '⛰️'],
    questions: [
      { ask: 'Cái gì bay trên núi?', right: 'mây trắng', wrong: ['gió mát', 'chim én'] },
      { ask: 'Gió mát thổi qua đâu?', right: 'đồi xanh', wrong: ['trên núi', 'bãi cỏ'] },
    ],
    says: { right: 'Mây bay trên núi, gió qua đồi.', wrong: 'Mây bay trên núi, mưa qua đồi.' },
  },
  {
    sentences: ['Nam nhìn cá dưới hồ.', 'Lan nhìn vịt trên hồ.'],
    pictures: ['🐟', '🦆'],
    questions: [
      { ask: 'Ai nhìn cá dưới hồ?', right: 'Nam', wrong: ['Lan', 'Tú'] },
      { ask: 'Lan nhìn vịt ở đâu?', right: 'trên hồ', wrong: ['dưới hồ', 'bên ao'] },
    ],
    says: { right: 'Nam nhìn cá, Lan nhìn vịt.', wrong: 'Nam nhìn vịt, Lan nhìn vịt.' },
  },
  {
    sentences: ['Cờ đỏ bay trên trường.', 'Trống kêu vang trong sân trường.'],
    pictures: ['🚩', '🥁'],
    questions: [
      { ask: 'Cái gì kêu vang trong sân?', right: 'trống', wrong: ['cờ đỏ', 'chuông'] },
      {
        ask: 'Trống kêu ở đâu?',
        right: 'trong sân trường',
        wrong: ['trên mái trường', 'bên cổng trường'],
      },
    ],
    says: { right: 'Cờ bay, trống kêu trong sân.', wrong: 'Cờ bay, chuông kêu trong sân.' },
  },
  {
    sentences: ['Cây xanh che mát sân trường.', 'Hoa đỏ nở bên cổng trường.'],
    pictures: ['🌳', '🌸'],
    questions: [
      { ask: 'Cái gì nở bên cổng trường?', right: 'hoa đỏ', wrong: ['cây xanh', 'lá vàng'] },
      { ask: 'Hoa đỏ nở ở đâu?', right: 'bên cổng', wrong: ['sân trường', 'mái trường'] },
    ],
    says: { right: 'Cây che mát, hoa nở bên cổng.', wrong: 'Cây che mát, hoa nở bên sân.' },
  },
  {
    sentences: ['Trống trường kêu lúc sáng.', 'Chuông lớp kêu lúc trưa.'],
    pictures: ['🥁', '🏫'],
    questions: [
      { ask: 'Cái gì kêu lúc sáng?', right: 'trống trường', wrong: ['chuông lớp', 'cờ đỏ'] },
      { ask: 'Chuông lớp kêu lúc nào?', right: 'lúc trưa', wrong: ['lúc sáng', 'lúc chiều'] },
    ],
    says: { right: 'Trống kêu sáng, chuông kêu trưa.', wrong: 'Trống kêu trưa, chuông kêu trưa.' },
  },
  {
    sentences: ['Gió nhẹ thổi qua sân.', 'Lá khô rơi bên thềm nhà.'],
    questions: [
      { ask: 'Cái gì rơi bên thềm nhà?', right: 'lá khô', wrong: ['gió nhẹ', 'hoa đỏ'] },
      { ask: 'Lá khô rơi ở đâu?', right: 'bên thềm', wrong: ['qua sân', 'trên mái'] },
    ],
    says: { right: 'Gió thổi, lá khô rơi bên thềm.', wrong: 'Gió thổi, lá xanh rơi bên thềm.' },
  },
  {
    sentences: ['Lan hái hoa tặng mẹ.', 'Chi hái hoa tặng bà.'],
    questions: [
      { ask: 'Ai hái hoa tặng mẹ?', right: 'Lan', wrong: ['Chi', 'Hà'] },
      { ask: 'Chi hái hoa tặng ai?', right: 'bà', wrong: ['mẹ', 'ông'] },
    ],
    says: { right: 'Lan tặng mẹ, Chi tặng bà.', wrong: 'Lan tặng bà, Chi tặng bà.' },
  },
];
