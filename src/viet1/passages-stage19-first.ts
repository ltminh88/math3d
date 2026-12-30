// Part of the stage 19 passages; see passages-stage19.ts.
import type { Passage } from './passage';

export const STAGE19_FIRST: readonly Passage[] = [
  {
    sentences: ['Mưa vừa tạnh, cầu vồng hiện ra.', 'Cả lớp ùa ra sân ngắm.'],
    pictures: ['🌧️', '🌈'],
    questions: [
      { ask: 'Cái gì vừa hiện ra?', right: 'cầu vồng', wrong: ['mưa', 'mặt trăng'] },
      { ask: 'Cả lớp ra đâu ngắm?', right: 'sân', wrong: ['cổng', 'đường'] },
    ],
    says: { right: 'Mưa tạnh rồi mới có cầu vồng.', wrong: 'Có cầu vồng rồi mới mưa.' },
  },
  {
    sentences: ['Hướng dương nở vàng cả vườn.', 'Bông nào cũng hướng về mặt trời.'],
    questions: [
      { ask: 'Hoa gì nở vàng cả vườn?', right: 'hướng dương', wrong: ['hoa sen', 'hoa hồng'] },
      { ask: 'Bông hoa hướng về đâu?', right: 'mặt trời', wrong: ['vườn', 'mặt đất'] },
    ],
    says: { right: 'Hoa hướng dương màu vàng.', wrong: 'Hoa hướng dương màu tím.' },
  },
  {
    sentences: ['Hồ trong vắt, nhìn thấy đáy.', 'Đàn cá lượn bên lá sen.'],
    questions: [
      { ask: 'Đàn cá lượn bên cái gì?', right: 'lá sen', wrong: ['đáy', 'thuyền'] },
      { ask: 'Nước hồ thế nào?', right: 'trong vắt', wrong: ['đục ngầu', 'cạn khô'] },
    ],
    says: { right: 'Cá bơi trong hồ nước trong.', wrong: 'Cá bơi trong hồ nước đục.' },
  },
  {
    sentences: ['Bà ngồi đan len bên cửa sổ.', 'Mèo nằm ngủ dưới chân bà.'],
    pictures: ['👵', '🐱'],
    questions: [
      { ask: 'Bà ngồi làm gì?', right: 'đan len', wrong: ['nằm ngủ', 'nấu cơm'] },
      { ask: 'Mèo ngủ ở đâu?', right: 'dưới chân bà', wrong: ['trong bếp', 'trên ghế'] },
    ],
    says: { right: 'Bà đan len, mèo ngủ.', wrong: 'Bà đan len, mèo chạy.' },
  },
  {
    sentences: ['Gió thổi mạnh, diều bay cao vút.', 'Lan chạy theo, cười thích thú.'],
    questions: [
      { ask: 'Cái gì bay cao vút?', right: 'diều', wrong: ['gió', 'mây'] },
      {
        ask: 'Vì sao diều bay cao?',
        right: 'gió thổi mạnh',
        wrong: ['trời lặng gió', 'trời mưa to'],
      },
    ],
    says: { right: 'Gió to, diều lên rất cao.', wrong: 'Gió to, diều rơi xuống đất.' },
  },
  {
    sentences: ['Sáng sớm, mây trắng phủ kín núi.', 'Trưa đến, mây tan dần.'],
    pictures: ['☁️', '⛰️'],
    questions: [
      { ask: 'Cái gì phủ kín núi?', right: 'mây trắng', wrong: ['nắng vàng', 'lá xanh'] },
      { ask: 'Mây tan khi nào?', right: 'trưa đến', wrong: ['sáng sớm', 'đêm rằm'] },
    ],
    says: { right: 'Buổi trưa, mây đã tan.', wrong: 'Buổi trưa, mây kín núi.' },
  },
  {
    sentences: ['Kiến tha vụn bánh mì về tổ.', 'Cả đàn nối đuôi nhau đi.'],
    questions: [
      { ask: 'Kiến tha gì về tổ?', right: 'vụn bánh mì', wrong: ['hạt gạo', 'lá khô'] },
      {
        ask: 'Đàn kiến đi thế nào?',
        right: 'nối đuôi nhau',
        wrong: ['chạy lung tung', 'đi một mình'],
      },
    ],
    says: { right: 'Cả đàn kiến cùng về tổ.', wrong: 'Một con kiến tự về tổ.' },
  },
  {
    sentences: ['Trời mưa to, đường làng trơn ướt.', 'Bố che ô đưa Tú đi học.'],
    pictures: ['🌧️', '☂️'],
    questions: [
      { ask: 'Cái gì trơn ướt?', right: 'đường làng', wrong: ['ô', 'sân gạch'] },
      { ask: 'Bố đưa Tú đi đâu?', right: 'đi học', wrong: ['đi chợ', 'về quê'] },
    ],
    says: { right: 'Tú đi học lúc trời mưa.', wrong: 'Tú đi học lúc trời nắng.' },
  },
  {
    sentences: ['Hoa hồng nở thơm ngát đầu ngõ.', 'Ong và bướm rủ nhau tìm đến.'],
    pictures: ['🐝', '🌹'],
    questions: [
      { ask: 'Hoa gì nở đầu ngõ?', right: 'hoa hồng', wrong: ['hoa cúc', 'hoa sen'] },
      {
        ask: 'Vì sao ong bướm tìm đến?',
        right: 'hoa thơm ngát',
        wrong: ['hoa héo khô', 'trời mưa to'],
      },
    ],
    says: { right: 'Ong bướm thích hoa thơm.', wrong: 'Ong bướm sợ hoa thơm.' },
  },
  {
    sentences: ['Đêm rằm, trăng tròn như cái đĩa.', 'Cả nhà ra thềm ngồi ngắm.'],
    questions: [
      { ask: 'Cái gì tròn như cái đĩa?', right: 'trăng', wrong: ['thềm', 'đèn'] },
      { ask: 'Trăng tròn khi nào?', right: 'đêm rằm', wrong: ['ban ngày', 'giữa trưa'] },
    ],
    says: { right: 'Đêm rằm trăng rất tròn.', wrong: 'Đêm rằm không có trăng.' },
  },
];
