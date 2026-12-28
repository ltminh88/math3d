// Texts every block of grade-1 maths shares: the names of the blocks, what stands on an answer and
// what a picture is called for a child who hears the page.
import { defineBlockWords } from './grade1-block-words';

export const sharedGrade1Words = defineBlockWords('grade1', {
  vi: {
    block1: 'Số đến 10',
    block2: 'Cộng, trừ trong 10',
    block3: 'Số đến 100',
    block4: 'Cộng, trừ trong 100',
    block5: 'Hình và vị trí',
    block6: 'Độ dài và thời gian',
    n: '{n}',
    sum: '{a} + {b}',
    difference: '{a} − {b}',
    more: '>',
    less: '<',
    same: '=',
    pictureOf: 'Hình vẽ: {thing}',
    oneThing: '{thing}',
    onceMore: 'Nghe lại hoặc đọc lại câu hỏi thật chậm nhé!',
    oneOfThese: '{others} hay {last}?',
  },
  en: {
    block1: 'Numbers to 10',
    block2: 'Add and subtract to 10',
    block3: 'Numbers to 100',
    block4: 'Add and subtract to 100',
    block5: 'Shapes and places',
    block6: 'Length and time',
    n: '{n}',
    sum: '{a} + {b}',
    difference: '{a} − {b}',
    more: '>',
    less: '<',
    same: '=',
    pictureOf: 'Picture: {thing}',
    oneThing: '1 {thing}',
    onceMore: 'Listen to the question or read it again, slowly!',
    oneOfThese: '{others} or {last}?',
  },
});
