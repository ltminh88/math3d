// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_FOURTH: readonly Passage[] = [
  {
    sentences: ['Mặt trời mọc sau núi cao.', 'Mây trắng trôi trên đồi xanh.'],
    pictures: ['☀️', '⛰️'],
    questions: [
      { ask: 'Cái gì mọc sau núi cao?', right: 'mặt trời', wrong: ['mây trắng', 'cầu vồng'] },
      {
        ask: 'Mây trắng trôi ở đâu?',
        right: 'trên đồi xanh',
        wrong: ['sau núi cao', 'giữa sân trường'],
      },
    ],
    says: { right: 'Mặt trời mọc, mây trên đồi.', wrong: 'Mặt trăng mọc, mây trên đồi.' },
  },
  {
    sentences: ['Hướng dương nở dưới mặt trời.', 'Cúc vàng nở trong bóng mát.'],
    pictures: ['🌻', '☀️'],
    questions: [
      { ask: 'Cái gì nở dưới mặt trời?', right: 'hướng dương', wrong: ['cúc vàng', 'hoa tím'] },
      {
        ask: 'Cúc vàng nở ở đâu?',
        right: 'trong bóng mát',
        wrong: ['dưới mặt trời', 'bên cổng trường'],
      },
    ],
    says: { right: 'Hướng dương, cúc vàng cùng nở.', wrong: 'Hướng dương, cúc trắng cùng nở.' },
  },
  {
    sentences: ['Cáo sưởi nắng bên đồi.', 'Thỏ nhảy trong bãi cỏ xanh.'],
    questions: [
      { ask: 'Ai sưởi nắng bên đồi?', right: 'cáo', wrong: ['thỏ', 'mèo'] },
      { ask: 'Thỏ nhảy ở đâu?', right: 'trong bãi cỏ', wrong: ['bên đồi', 'ngoài sân'] },
    ],
    says: { right: 'Cáo sưởi nắng, thỏ nhảy trên cỏ.', wrong: 'Cáo sưởi nắng, thỏ ngủ trên cỏ.' },
  },
  {
    sentences: ['Mưa nhẹ rơi trên mái nhà.', 'Gió nhẹ thổi qua vườn cây.'],
    pictures: ['🌧️', '🌬️'],
    questions: [
      { ask: 'Cái gì rơi trên mái nhà?', right: 'mưa nhẹ', wrong: ['gió nhẹ', 'lá khô'] },
      { ask: 'Gió nhẹ thổi qua đâu?', right: 'vườn cây', wrong: ['mái nhà', 'vườn rau'] },
    ],
    says: { right: 'Mưa rơi trên mái, gió qua vườn.', wrong: 'Mưa rơi trên mái, gió qua sân.' },
  },
  {
    sentences: ['Cây bàng che mát cổng trường.', 'Cây phượng nở hoa bên sân.'],
    pictures: ['🌳', '🏫'],
    questions: [
      { ask: 'Cái gì che mát cổng trường?', right: 'cây bàng', wrong: ['cây phượng', 'cây xanh'] },
      { ask: 'Cây phượng nở hoa ở đâu?', right: 'bên sân', wrong: ['cổng trường', 'mái trường'] },
    ],
    says: { right: 'Bàng che mát, phượng nở hoa.', wrong: 'Bàng che mát, phượng nở lá.' },
  },
  {
    sentences: ['Diều giấy bay cao trong gió.', 'Chim én bay thấp trên đồng.'],
    pictures: ['🪁', '🐦'],
    questions: [
      { ask: 'Cái gì bay cao trong gió?', right: 'diều giấy', wrong: ['chim én', 'mây trắng'] },
      { ask: 'Chim én bay thế nào?', right: 'thấp', wrong: ['cao', 'nhanh'] },
    ],
    says: { right: 'Diều bay cao, chim én bay thấp.', wrong: 'Diều bay thấp, chim én bay thấp.' },
  },
  {
    sentences: ['Gió thổi lá đỏ bay xa.', 'Mưa làm lá xanh ướt sũng.'],
    pictures: ['🌧️', '🍁'],
    questions: [
      { ask: 'Cái gì thổi lá đỏ bay xa?', right: 'gió', wrong: ['mưa', 'nắng'] },
      { ask: 'Mưa làm lá xanh thế nào?', right: 'ướt sũng', wrong: ['khô ráo', 'bay xa'] },
    ],
    says: { right: 'Gió thổi lá đỏ, mưa làm ướt.', wrong: 'Gió thổi lá xanh, mưa làm ướt.' },
  },
  {
    sentences: ['Mây xám bay trên núi cao.', 'Gió mạnh thổi mây qua đồi.'],
    pictures: ['☁️', '🌬️'],
    questions: [
      { ask: 'Cái gì bay trên núi cao?', right: 'mây xám', wrong: ['gió mạnh', 'mây trắng'] },
      { ask: 'Gió mạnh thổi mây qua đâu?', right: 'qua đồi', wrong: ['trên núi', 'bãi cỏ'] },
    ],
    says: { right: 'Mây trên núi, gió qua đồi.', wrong: 'Mây trên đồi, gió qua đồi.' },
  },
  {
    sentences: ['Tú nhìn mưa ngoài hiên.', 'Hà nhìn nắng trong sân.'],
    questions: [
      { ask: 'Ai nhìn mưa ngoài hiên?', right: 'Tú', wrong: ['Hà', 'Lan'] },
      { ask: 'Hà nhìn nắng ở đâu?', right: 'trong sân', wrong: ['ngoài hiên', 'trên trời'] },
    ],
    says: { right: 'Tú nhìn mưa, Hà nhìn nắng.', wrong: 'Tú nhìn nắng, Hà nhìn nắng.' },
  },
  {
    sentences: ['Đường làng cong bên ruộng lúa.', 'Cầu tre bắc qua suối nhỏ.'],
    questions: [
      { ask: 'Cái gì bắc qua suối nhỏ?', right: 'cầu tre', wrong: ['đường làng', 'cầu đá'] },
      { ask: 'Cầu tre bắc qua đâu?', right: 'suối nhỏ', wrong: ['ruộng lúa', 'vườn rau'] },
    ],
    says: { right: 'Đường cong, cầu tre qua suối.', wrong: 'Đường cong, cầu tre qua sông.' },
  },
];
