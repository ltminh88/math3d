// Block 1, numbers to ten: each stage's name on its card (`stage<n>`), what VLM says while it is
// played (`guide<n>`), the questions and the hints. A question has at most 45 characters.
import { defineBlockWords } from '../grade1-block-words';

export const numbersToTenWords = defineBlockWords('grade1NumbersToTen', {
  vi: {
    stage1: 'Đếm đến 5',
    guide1: 'Chạm vào từng vật để đếm nhé.',
    howMany: 'Có mấy {thing}?',
    lookTouchEach: 'Chạm vào từng {thing} để đếm nhé.',
    planLastNumber: 'Đếm lần lượt 1, 2, 3… Số đếm cuối cùng là số cần tìm.',
  },
  en: {
    stage1: 'Count to 5',
    guide1: 'Tap each thing to count it.',
    howMany: 'How many {thing} are there?',
    lookTouchEach: 'Tap each one of the {thing} to count them.',
    planLastNumber: 'Count 1, 2, 3… The last number you say is the answer.',
  },
});
