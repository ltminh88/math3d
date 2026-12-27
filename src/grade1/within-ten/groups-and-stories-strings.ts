// The words of stages 7, 9 and 12: two groups put together, things that go away, and stories of both.
// Each way of coming and going has its own sentence, in both languages, because no single verb fits
// a fish and an apple. The English stories are told in the past, where one and many sound alike.
// The hints are heard by children who cannot read yet and never name a number.
import { defineBlockWords } from '../grade1-block-words';
import type { StoryWay } from './how-things-come-and-go';

interface WayWords {
  /** In the short question under a picture. */
  readonly gone: string;
  readonly more: string;
  readonly fewer: string;
}

const VI: Readonly<Record<StoryWay, WayWords>> = {
  perch: {
    gone: 'bay đi {b} {counter}',
    more: 'Trên cây có {a} {thing}, thêm {b} {counter} bay tới.',
    fewer: 'Trên cây có {a} {thing}, {b} {counter} bay đi.',
  },
  fly: {
    gone: 'bay đi {b} {counter}',
    more: 'Trong vườn có {a} {thing}, thêm {b} {counter} bay tới.',
    fewer: 'Trong vườn có {a} {thing}, {b} {counter} bay đi.',
  },
  float: {
    gone: 'bay mất {b} {counter}',
    more: 'Bé có {a} {thing}, mẹ mua thêm {b} {counter}.',
    fewer: 'Bé có {a} {thing}, bay mất {b} {counter}.',
  },
  swim: {
    gone: 'bơi đi {b} {counter}',
    more: 'Trong hồ có {a} {thing}, thêm {b} {counter} bơi tới.',
    fewer: 'Trong hồ có {a} {thing}, {b} {counter} bơi đi.',
  },
  run: {
    gone: 'chạy đi {b} {counter}',
    more: 'Trên bãi cỏ có {a} {thing}, thêm {b} {counter} chạy tới.',
    fewer: 'Trên bãi cỏ có {a} {thing}, {b} {counter} chạy đi.',
  },
  drive: {
    gone: 'chạy đi {b} {counter}',
    more: 'Bãi xe có {a} {thing}, thêm {b} {counter} chạy vào.',
    fewer: 'Bãi xe có {a} {thing}, {b} {counter} chạy ra.',
  },
  basket: {
    gone: 'lấy đi {b} {counter}',
    more: 'Trong rổ có {a} {thing}, mẹ bỏ thêm {b} {counter} vào.',
    fewer: 'Trong rổ có {a} {thing}, mẹ lấy ra {b} {counter}.',
  },
  toys: {
    gone: 'lấy đi {b} {counter}',
    more: 'Trong rổ có {a} {thing}, bé bỏ thêm {b} {counter}.',
    fewer: 'Trong rổ có {a} {thing}, bé lấy ra {b} {counter}.',
  },
  vase: {
    gone: 'lấy đi {b} {counter}',
    more: 'Trong lọ có {a} {thing}, mẹ cắm thêm {b} {counter}.',
    fewer: 'Trong lọ có {a} {thing}, mẹ lấy ra {b} {counter}.',
  },
};

const EN: Readonly<Record<StoryWay, WayWords>> = {
  perch: {
    gone: '{b} flew away',
    more: 'There were {a} {thing} in the tree. {b} more flew in.',
    fewer: 'There were {a} {thing} in the tree. {b} flew away.',
  },
  fly: {
    gone: '{b} flew away',
    more: 'There were {a} {thing} in the garden. {b} more flew in.',
    fewer: 'There were {a} {thing} in the garden. {b} flew away.',
  },
  float: {
    gone: '{b} flew away',
    more: 'You had {a} {thing}. Mum bought {b} more.',
    fewer: 'You had {a} {thing}. {b} flew away.',
  },
  swim: {
    gone: '{b} swam away',
    more: 'There were {a} {thing} in the pond. {b} more swam in.',
    fewer: 'There were {a} {thing} in the pond. {b} swam away.',
  },
  run: {
    gone: '{b} ran away',
    more: 'There were {a} {thing} on the grass. {b} more came running.',
    fewer: 'There were {a} {thing} on the grass. {b} ran away.',
  },
  drive: {
    gone: '{b} drove away',
    more: 'There were {a} {thing} in the car park. {b} more drove in.',
    fewer: 'There were {a} {thing} in the car park. {b} drove out.',
  },
  basket: {
    gone: 'Mum took {b}',
    more: 'There were {a} {thing} in the basket. Mum put in {b} more.',
    fewer: 'There were {a} {thing} in the basket. Mum took out {b}.',
  },
  toys: {
    gone: 'you took {b}',
    more: 'There were {a} {thing} in the basket. You put in {b} more.',
    fewer: 'There were {a} {thing} in the basket. You took out {b}.',
  },
  vase: {
    gone: 'Mum took {b}',
    more: 'There were {a} {thing} in the vase. Mum put in {b} more.',
    fewer: 'There were {a} {thing} in the vase. Mum took out {b}.',
  },
};

type Question = 'Left' | 'Sum' | 'More' | 'Fewer';
type StoryKey = `${StoryWay}${Question}`;

/** The four questions about every way: the short one, the same asked for its sum, both stories. */
function questionsOf(
  words: Readonly<Record<StoryWay, WayWords>>,
  question: (way: WayWords) => Readonly<Record<Question, string>>,
): Record<StoryKey, string> {
  return Object.fromEntries(
    Object.entries(words).flatMap(([way, its]) =>
      Object.entries(question(its)).map(([asked, text]) => [`${way}${asked}`, text]),
    ),
  ) as Record<StoryKey, string>;
}

export const groupsAndStoriesWords = defineBlockWords('grade1GroupsAndStories', {
  vi: {
    ...questionsOf(VI, ({ gone, more, fewer }) => ({
      Left: `Có {a} {thing}, ${gone}. Còn mấy {counter}?`,
      Sum: `Có {a} {thing}, ${gone}. Phép tính nào đúng?`,
      More: `${more} Có tất cả mấy {counter}?`,
      Fewer: `${fewer} Còn lại mấy {counter}?`,
    })),
    stage7: 'Gộp lại',
    guide7: 'Gộp hai nhóm lại rồi đếm hết nhé.',
    stage9: 'Bớt đi',
    guide9: 'Xem bớt đi mấy, rồi đếm số còn lại nhé.',
    stage12: 'Bài toán bằng tranh',
    guide12: 'Nghe câu chuyện, nhìn tranh rồi tính nhé.',
    joinGroups: 'Gộp {a} {thing} và {b} {thing}: có mấy {counter}?',
    whichSumPicture: 'Phép tính nào đúng với hình?',
    lookBothGroups: 'Chạm từng {thing} ở cả hai nhóm để đếm.',
    planCountOnward: 'Đếm hết nhóm này rồi đếm tiếp sang nhóm kia, đừng đếm lại từ đầu.',
    lookEachGroup: 'Đếm riêng từng nhóm xem mỗi nhóm có mấy {counter}.',
    planJoinIsPlus: 'Gộp lại là phép cộng: số của nhóm này cộng số của nhóm kia.',
    lookWhichAreGone: 'Nhìn xem bớt đi những {counter} nào.',
    planCountStaying: 'Chỉ đếm những {counter} còn lại thôi nhé.',
    planNoneStaying: 'Nhìn xem còn {counter} nào ở lại không nhé.',
    lookStartAndGone: 'Lúc đầu có mấy {counter}? Rồi bớt đi mấy {counter}?',
    planTakeIsMinus: 'Bớt đi là phép trừ: số lúc đầu đứng trước, số bớt đi đứng sau.',
    lookMoreOrFewer: 'Nhìn hình xem: thêm vào hay bớt đi?',
    planMoreIsPlus: 'Thêm vào thì làm phép cộng. Chạm vào hình để đếm cũng được.',
    planFewerIsMinus: 'Bớt đi thì làm phép trừ. Chạm vào hình để đếm cũng được.',
  },
  en: {
    ...questionsOf(EN, ({ gone, more, fewer }) => ({
      Left: `{a} {thing}, and ${gone}. How many are left?`,
      Sum: `{a} {thing}, and ${gone}. Which sum is right?`,
      More: `${more} How many altogether?`,
      Fewer: `${fewer} How many are left?`,
    })),
    stage7: 'Put together',
    guide7: 'Put both groups together and count them all.',
    stage9: 'Take away',
    guide9: 'See how many go, then count the ones that stay.',
    stage12: 'Picture problems',
    guide12: 'Listen to the story, look at the picture, then work it out.',
    joinGroups: 'Put {a} {thing} and {b} {thing} together. How many?',
    whichSumPicture: 'Which sum goes with the picture?',
    lookBothGroups: 'Touch each one in both groups to count them.',
    planCountOnward: 'Count one group, then go on counting in the other one.',
    lookEachGroup: 'Count each group by itself.',
    planJoinIsPlus: 'Putting together is plus: one group plus the other group.',
    lookWhichAreGone: 'See which ones go away.',
    planCountStaying: 'Count only the ones that are left.',
    planNoneStaying: 'See whether any are left at all.',
    lookStartAndGone: 'How many were there at the start? How many went away?',
    planTakeIsMinus: 'Taking away is minus: the number at the start comes first.',
    lookMoreOrFewer: 'Look at the picture: are more coming, or are some leaving?',
    planMoreIsPlus: 'More come, so it is plus. You can count on the picture too.',
    planFewerIsMinus: 'Some go, so it is minus. You can count on the picture too.',
  },
});
