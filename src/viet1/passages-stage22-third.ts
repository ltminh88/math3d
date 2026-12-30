// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_THIRD: readonly LongPassage[] = [
  {
    sentences: [
      'Sáng sớm, gà mẹ dẫn con ra sân.',
      'Năm gà con chạy quanh đống lá khô.',
      'Gà mẹ bới lá tìm sâu nhỏ.',
    ],
    pictures: ['🐔', '🍃'],
    about: { right: 'gà mẹ và đàn con', wrong: ['đống lá khô trên sân', 'đàn vịt con dưới ao'] },
    says: { right: 'Năm gà con chạy quanh lá.', wrong: 'Bốn gà con chạy quanh lá.' },
    gap: { word: 'bới', wrong: ['bơi', 'bợi'] },
  },
  {
    sentences: [
      'Đầu xuân, ngô mới nảy mầm.',
      'Sáu con gà bới quanh ruộng.',
      'Ngô non xanh dần sau một tuần.',
      'Bố rào ruộng ngô cẩn thận.',
    ],
    pictures: ['🐔', '🌽'],
    about: { right: 'ruộng ngô đầu xuân', wrong: ['gà bới quanh ruộng', 'ruộng lúa đầu xuân'] },
    says: { right: 'Có sáu con gà.', wrong: 'Có năm con gà.' },
    gap: { word: 'rào', wrong: ['ráo', 'rạo'] },
  },
  {
    sentences: [
      'Giàn nho sau nhà đầy nắng.',
      'Bảy con gà đứng dưới giàn nho.',
      'Chiều mát, gà chạy ra sân.',
    ],
    pictures: ['🐔', '🍇'],
    about: { right: 'gà dưới giàn nho', wrong: ['gà chạy ra sân', 'chó dưới giàn nho'] },
    says: { right: 'Bảy con gà đứng dưới giàn.', wrong: 'Sáu con gà đứng dưới giàn.' },
    gap: { word: 'sau', wrong: ['sâu', 'sao'] },
  },
  {
    sentences: [
      'Vườn cà chua đỏ quả đầu hè.',
      'Tám con gà chạy quanh vườn.',
      'Gà mổ nhẹ quả cà chua rụng.',
      'Chiều về, mẹ nhặt quả chín.',
    ],
    pictures: ['🐔', '🍅'],
    about: {
      right: 'gà trong vườn cà chua',
      wrong: ['mẹ nhặt quả cà chua', 'chó trong vườn cà chua'],
    },
    says: { right: 'Tám con gà chạy trong vườn.', wrong: 'Bảy con gà chạy trong vườn.' },
    gap: { word: 'mổ', wrong: ['mô', 'mố'] },
  },
  {
    sentences: [
      'Trưa hè, nắng trải khắp sân.',
      'Ba bạn nhỏ ngồi dưới cây bàng.',
      'Nắng dịu dần khi chiều xuống.',
    ],
    about: { right: 'trưa hè trên sân', wrong: ['ba bạn dưới cây', 'đêm hè trên sân'] },
    says: { right: 'Ba bạn nhỏ ngồi dưới bóng cây.', wrong: 'Hai bạn nhỏ ngồi dưới bóng cây.' },
    gap: { word: 'trải', wrong: ['trái', 'trại'] },
  },
  {
    sentences: [
      'Sáng sớm, sông lặng như gương.',
      'Bốn con vịt bơi dọc bờ.',
      'Nước trong veo thấy đáy cát.',
      'Trưa, vịt lên bờ rỉa lông.',
    ],
    about: { right: 'vịt bơi trên sông', wrong: ['đáy cát dưới sông', 'cá bơi dưới sông'] },
    says: { right: 'Bốn con vịt bơi trên sông.', wrong: 'Ba con vịt bơi trên sông.' },
    gap: { word: 'veo', wrong: ['véo', 'vẹo'] },
  },
  {
    sentences: [
      'Biển xanh sóng vỗ bờ cát.',
      'Năm con cua bò ngang cát ướt.',
      'Sóng rút, cua chui xuống hang.',
    ],
    about: { right: 'cua trên bờ biển', wrong: ['sóng vỗ bờ cát', 'bé tắm dưới biển'] },
    says: { right: 'Năm con cua bò trên cát.', wrong: 'Bốn con cua bò trên cát.' },
    gap: { word: 'ngang', wrong: ['ngáng', 'ngạng'] },
  },
  {
    sentences: [
      'Đầu xuân, núi phủ mây trắng.',
      'Ba con dê leo sườn núi đá.',
      'Dê gặm cỏ non bên khe suối.',
      'Chiều xuống, dê về nhà.',
    ],
    about: { right: 'đàn dê trên núi', wrong: ['mây trắng trên núi', 'đàn bò trên núi'] },
    says: { right: 'Ba con dê leo sườn núi.', wrong: 'Hai con dê leo sườn núi.' },
    gap: { word: 'gặm', wrong: ['gắm', 'gâm'] },
  },
];
