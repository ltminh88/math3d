// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_THIRD: readonly Passage[] = [
  {
    sentences: ['Xe đạp chạy trên đường làng.', 'Trâu đi chậm bên ruộng lúa.'],
    pictures: ['🐃', '🌾'],
    questions: [
      { ask: 'Cái gì chạy trên đường làng?', right: 'xe đạp', wrong: ['trâu', 'ngựa'] },
      {
        ask: 'Trâu đi ở đâu?',
        right: 'bên ruộng lúa',
        wrong: ['trên đường làng', 'trong sân nhà'],
      },
    ],
    says: { right: 'Xe đạp chạy, trâu đi chậm.', wrong: 'Xe đạp chạy, trâu đi nhanh.' },
  },
  {
    sentences: ['Trâu ăn cỏ bên đường.', 'Bò ăn cỏ trong chuồng.'],
    pictures: ['🐃', '🛣️'],
    questions: [
      { ask: 'Ai ăn cỏ bên đường?', right: 'trâu', wrong: ['bò', 'dê'] },
      { ask: 'Bò ăn cỏ ở đâu?', right: 'trong chuồng', wrong: ['bên đường', 'ngoài sân'] },
    ],
    says: { right: 'Trâu, bò cùng ăn cỏ.', wrong: 'Trâu, dê cùng ăn cỏ.' },
  },
  {
    sentences: ['Lúa vàng chín bên đường.', 'Ngô xanh cao trong vườn.'],
    questions: [
      { ask: 'Cái gì chín bên đường?', right: 'lúa vàng', wrong: ['ngô xanh', 'hoa đỏ'] },
      { ask: 'Ngô xanh cao ở đâu?', right: 'trong vườn', wrong: ['bên đường', 'ngoài sân'] },
    ],
    says: { right: 'Lúa chín, ngô cao trong vườn.', wrong: 'Lúa chín, ngô cao trong sân.' },
  },
  {
    sentences: ['Nắng vàng trên ruộng lúc chiều.', 'Mây hồng trên đồi lúc sáng.'],
    questions: [
      { ask: 'Cái gì trên ruộng lúc chiều?', right: 'nắng vàng', wrong: ['mây hồng', 'mưa nhẹ'] },
      { ask: 'Mây hồng trên đồi lúc nào?', right: 'lúc sáng', wrong: ['lúc chiều', 'lúc trưa'] },
    ],
    says: { right: 'Nắng trên ruộng, mây trên đồi.', wrong: 'Nắng trên đồi, mây trên đồi.' },
  },
  {
    sentences: ['Vịt trắng bơi trên hồ nước.', 'Cá vàng bơi dưới lá sen.'],
    pictures: ['🦆', '🍃'],
    questions: [
      { ask: 'Ai bơi trên hồ nước?', right: 'vịt trắng', wrong: ['cá vàng', 'gà con'] },
      { ask: 'Cá vàng bơi ở đâu?', right: 'dưới lá sen', wrong: ['trên hồ nước', 'bên bờ ao'] },
    ],
    says: { right: 'Vịt bơi trên hồ, cá dưới sen.', wrong: 'Vịt bơi trên hồ, cá trên sen.' },
  },
  {
    sentences: ['Chó nằm trước cửa nhà.', 'Mèo nằm sau vườn rau.'],
    questions: [
      { ask: 'Ai nằm trước cửa nhà?', right: 'chó', wrong: ['mèo', 'gà'] },
      { ask: 'Mèo nằm ở đâu?', right: 'sau vườn rau', wrong: ['trước cửa nhà', 'trong sân nhà'] },
    ],
    says: { right: 'Chó trước cửa, mèo sau vườn.', wrong: 'Chó trước cửa, mèo trước vườn.' },
  },
  {
    sentences: ['Gà con chạy trong sân nhà.', 'Vịt con bơi trong ao nhỏ.'],
    pictures: ['🐤', '🦆'],
    questions: [
      { ask: 'Ai chạy trong sân nhà?', right: 'gà con', wrong: ['vịt con', 'chó con'] },
      {
        ask: 'Vịt con bơi ở đâu?',
        right: 'trong ao nhỏ',
        wrong: ['trong sân nhà', 'ngoài vườn rau'],
      },
    ],
    says: { right: 'Gà con chạy, vịt con bơi.', wrong: 'Gà con bơi, vịt con bơi.' },
  },
  {
    sentences: ['Giỏ táo xanh để trong nhà.', 'Giỏ táo đỏ để ngoài sân.'],
    questions: [
      { ask: 'Cái gì để trong nhà?', right: 'giỏ táo xanh', wrong: ['giỏ táo đỏ', 'giỏ cam vàng'] },
      { ask: 'Giỏ táo đỏ để ở đâu?', right: 'ngoài sân', wrong: ['trong nhà', 'trên bàn'] },
    ],
    says: { right: 'Táo xanh trong, táo đỏ ngoài.', wrong: 'Táo xanh ngoài, táo đỏ ngoài.' },
  },
  {
    sentences: ['Bé mặc áo ấm vì trời lạnh.', 'Bạn đội mũ vì nắng gắt.'],
    questions: [
      { ask: 'Ai mặc áo ấm?', right: 'bé', wrong: ['bạn', 'mẹ'] },
      { ask: 'Bạn đội mũ vì sao?', right: 'nắng gắt', wrong: ['trời lạnh', 'mưa to'] },
    ],
    says: { right: 'Bé mặc ấm, bạn đội mũ.', wrong: 'Bé mặc ấm, bạn đội khăn.' },
  },
  {
    sentences: ['Bình ngắm trăng trên đồi.', 'Tú ngắm sao bên hồ.'],
    questions: [
      { ask: 'Ai ngắm trăng trên đồi?', right: 'Bình', wrong: ['Tú', 'Nam'] },
      { ask: 'Tú ngắm sao ở đâu?', right: 'bên hồ', wrong: ['trên đồi', 'trong sân'] },
    ],
    says: { right: 'Bình ngắm trăng, Tú ngắm sao.', wrong: 'Bình ngắm sao, Tú ngắm sao.' },
  },
];
