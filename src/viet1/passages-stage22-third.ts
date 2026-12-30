// Part of the nature passages of stage 22; see passages-stage22.ts.
import type { LongPassage } from './long-passage';

export const STAGE22_THIRD: readonly LongPassage[] = [
  {
    sentences: [
      'Gà mẹ dẫn đàn con ra sân sớm.',
      'Năm gà con chạy quanh đống lá khô.',
      'Gà mẹ bới lá tìm sâu nhỏ.',
    ],
    pictures: ['🐔', '🍃'],
    about: { right: 'gà con quanh đống lá', wrong: ['năm gà con', 'sâu nhỏ'] },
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
    about: { right: 'gà bới quanh ruộng ngô', wrong: ['đầu xuân', 'một tuần'] },
    says: { right: 'Sáu con gà bới đất.', wrong: 'Năm con gà bới đất.' },
    gap: { word: 'rào', wrong: ['ráo', 'rạo'] },
  },
  {
    sentences: [
      'Giàn nho sau nhà sai quả.',
      'Bảy con gà đứng dưới giàn nho.',
      'Chiều mát, gà về chuồng ngủ sớm.',
    ],
    pictures: ['🐔', '🍇'],
    about: { right: 'gà dưới giàn nho', wrong: ['bảy con gà', 'ngủ sớm'] },
    says: { right: 'Bảy con gà đứng dưới giàn.', wrong: 'Sáu con gà đứng dưới giàn.' },
    gap: { word: 'chuồng', wrong: ['chuông', 'chuộng'] },
  },
  {
    sentences: [
      'Vườn cà chua đỏ quả đầu hè.',
      'Tám con gà chạy quanh vườn.',
      'Gà mổ nhẹ quả cà chua rụng.',
      'Chiều về, mẹ nhặt quả chín.',
    ],
    pictures: ['🐔', '🍅'],
    about: { right: 'gà trong vườn cà chua', wrong: ['tám con gà', 'quả chín'] },
    says: { right: 'Tám con gà chạy trong vườn.', wrong: 'Bảy con gà chạy trong vườn.' },
    gap: { word: 'mổ', wrong: ['mô', 'mố'] },
  },
  {
    sentences: [
      'Trưa hè, nắng trải khắp sân.',
      'Ba bạn nhỏ ngồi bóng cây bàng.',
      'Nắng dịu dần khi chiều xuống.',
    ],
    about: { right: 'nắng trưa hè', wrong: ['ba bạn nhỏ', 'chiều xuống'] },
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
    about: { right: 'vịt bơi trên sông', wrong: ['bốn con vịt', 'đáy cát'] },
    says: { right: 'Bốn con vịt bơi trên sông.', wrong: 'Ba con vịt bơi trên sông.' },
    gap: { word: 'veo', wrong: ['véo', 'vẹo'] },
  },
  {
    sentences: [
      'Biển xanh sóng vỗ bờ cát.',
      'Năm con cua bò ngang cát ướt.',
      'Sóng rút, cua chui xuống hang.',
    ],
    about: { right: 'cua trên bờ biển', wrong: ['năm con cua', 'bờ cát'] },
    says: { right: 'Năm con cua bò trên cát.', wrong: 'Bốn con cua bò trên cát.' },
    gap: { word: 'ngang', wrong: ['ngáng', 'ngạng'] },
  },
  {
    sentences: [
      'Đầu xuân, núi phủ mây trắng.',
      'Ba con dê leo sườn núi đá.',
      'Dê gặm cỏ non bên khe suối.',
      'Chiều xuống, dê về chuồng.',
    ],
    about: { right: 'dê trên núi đầu xuân', wrong: ['ba con dê', 'khe suối'] },
    says: { right: 'Ba con dê leo sườn núi.', wrong: 'Hai con dê leo sườn núi.' },
    gap: { word: 'gặm', wrong: ['gắm', 'gâm'] },
  },
];
