// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_FIRST: readonly Passage[] = [
  {
    sentences: ['Chim hót trên cây cao.', 'Mèo nằm dưới gốc cây.'],
    pictures: ['🐦', '🌳'],
    questions: [
      { ask: 'Ai hót trên cây cao?', right: 'chim', wrong: ['mèo', 'chó'] },
      { ask: 'Mèo nằm ở đâu?', right: 'dưới gốc cây', wrong: ['trên cây cao', 'trong sân nhà'] },
    ],
    says: { right: 'Chim hót, mèo nằm dưới cây.', wrong: 'Chim hót, chó nằm dưới cây.' },
  },
  {
    sentences: ['Lá đỏ rơi dưới cây.', 'Lá xanh còn trên cành.'],
    pictures: ['🍁', '🍃'],
    questions: [
      { ask: 'Cái gì rơi dưới cây?', right: 'lá đỏ', wrong: ['lá xanh', 'hoa đỏ'] },
      { ask: 'Lá xanh còn ở đâu?', right: 'trên cành', wrong: ['dưới cây', 'trong sân'] },
    ],
    says: { right: 'Lá đỏ rơi, lá xanh trên cành.', wrong: 'Lá đỏ rơi, lá xanh dưới cây.' },
  },
  {
    sentences: ['Bọ rùa bò trên lá cây.', 'Kiến bò dưới gốc cây.'],
    questions: [
      { ask: 'Ai bò trên lá cây?', right: 'bọ rùa', wrong: ['kiến', 'ong'] },
      { ask: 'Kiến bò ở đâu?', right: 'dưới gốc cây', wrong: ['trên lá cây', 'ngoài sân nhà'] },
    ],
    says: { right: 'Bọ rùa và kiến cùng bò.', wrong: 'Bọ rùa và ong cùng bò.' },
  },
  {
    sentences: ['Nắng sáng chiếu sân trường.', 'Bóng cây mát bên cổng trường.'],
    questions: [
      { ask: 'Cái gì chiếu sân trường?', right: 'nắng sáng', wrong: ['bóng cây', 'mưa nhẹ'] },
      {
        ask: 'Bóng cây mát ở đâu?',
        right: 'bên cổng trường',
        wrong: ['giữa sân trường', 'trên mái trường'],
      },
    ],
    says: { right: 'Nắng chiếu sân, bóng cây mát.', wrong: 'Mưa rơi sân, bóng cây mát.' },
  },
  {
    sentences: ['Sân trường rộng và sạch.', 'Cờ đỏ bay trên mái trường.'],
    pictures: ['🚩', '🏫'],
    questions: [
      { ask: 'Cái gì bay trên mái trường?', right: 'cờ đỏ', wrong: ['sân trường', 'lá xanh'] },
      {
        ask: 'Cờ đỏ bay ở đâu?',
        right: 'trên mái trường',
        wrong: ['giữa sân trường', 'bên cổng trường'],
      },
    ],
    says: { right: 'Sân sạch, cờ bay trên mái.', wrong: 'Sân bẩn, cờ bay trên mái.' },
  },
  {
    sentences: ['Mưa rơi trên sân trường.', 'Bé che ô đi vào lớp.'],
    questions: [
      { ask: 'Ai che ô đi vào lớp?', right: 'bé', wrong: ['bạn', 'mẹ'] },
      { ask: 'Bé che ô đi vào đâu?', right: 'vào lớp', wrong: ['trên sân', 'ngoài cổng'] },
    ],
    says: { right: 'Mưa rơi, bé che ô vào lớp.', wrong: 'Mưa rơi, bé che mũ vào lớp.' },
  },
  {
    sentences: ['Cầu vồng hiện sau mưa.', 'Mây đen tan dần lúc chiều.'],
    questions: [
      { ask: 'Cái gì hiện sau mưa?', right: 'cầu vồng', wrong: ['mây đen', 'nắng vàng'] },
      { ask: 'Mây đen tan lúc nào?', right: 'lúc chiều', wrong: ['sau mưa', 'lúc sáng'] },
    ],
    says: { right: 'Sau mưa, cầu vồng hiện lên.', wrong: 'Sau mưa, mặt trời hiện lên.' },
  },
  {
    sentences: ['Ếch kêu bên ao sau mưa.', 'Cá bơi giữa ao sâu.'],
    pictures: ['🐸', '🌧️'],
    questions: [
      { ask: 'Ai kêu bên ao?', right: 'ếch', wrong: ['cá', 'vịt'] },
      { ask: 'Cá bơi ở đâu?', right: 'giữa ao', wrong: ['bên ao', 'trên bờ'] },
    ],
    says: { right: 'Ếch kêu, cá bơi trong ao.', wrong: 'Ếch kêu, vịt bơi trong ao.' },
  },
  {
    sentences: ['Đường làng dài và sạch.', 'Lúa xanh mọc hai bên đường.'],
    pictures: ['🛣️', '🌾'],
    questions: [
      { ask: 'Cái gì dài và sạch?', right: 'đường làng', wrong: ['lúa xanh', 'sân nhà'] },
      {
        ask: 'Lúa xanh mọc ở đâu?',
        right: 'hai bên đường',
        wrong: ['giữa sân trường', 'trong vườn nhà'],
      },
    ],
    says: { right: 'Đường sạch, lúa mọc bên đường.', wrong: 'Đường bẩn, lúa mọc bên đường.' },
  },
  {
    sentences: ['Bé nhìn nắng trên sân.', 'Bạn nhìn mây trên trời.'],
    questions: [
      { ask: 'Ai nhìn nắng trên sân?', right: 'bé', wrong: ['bạn', 'chị'] },
      { ask: 'Bạn nhìn mây ở đâu?', right: 'trên trời', wrong: ['trên sân', 'dưới cây'] },
    ],
    says: { right: 'Bé nhìn nắng, bạn nhìn mây.', wrong: 'Bé nhìn mưa, bạn nhìn mây.' },
  },
];
