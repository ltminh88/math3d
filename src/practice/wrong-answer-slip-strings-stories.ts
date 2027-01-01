// What the slip behind a wrong button sounds like: the calculation that fits a story, and the
// words "times as many", "fewer", "shared equally" in it.
export const STORY_SLIP_VI = {
  slipPartOfTheStory:
    'Phép tính đó mới là một phần của bài. Bạn đọc lại đề xem còn phải tính gì nữa nhé.',
  slipMoreOrFewer: 'Đọc lại đề xem bạn thứ hai có nhiều hơn hay ít hơn nhé.',
  slipTellTheStory: 'Bạn đọc lại đề, xem phép tính đó có đúng với chuyện trong đề không nhé.',
  slipTimesIsNotMore: '“Gấp {n} lần” khác với thêm {n}. Bạn đọc lại đề nhé.',
  slipBoxesPlusThings:
    'Bạn cộng số hộp với số đồ trong hộp rồi. Hai thứ khác nhau, không cộng được đâu.',
  slipCratesPlusThings:
    'Bạn cộng số thùng với số quả trong thùng rồi. Hai thứ khác nhau, không cộng được đâu.',
  slipBagsPlusThings:
    'Bạn cộng số túi với số đồ trong túi rồi. Hai thứ khác nhau, không cộng được đâu.',
  slipSharingIsNotLess: '“Chia đều” khác với bớt đi. Bạn đọc lại đề nhé.',
  slipDividedIsNotFewer: '“Giảm đi {n} lần” khác với bớt đi {n}. Bạn đọc lại đề nhé.',
  slipTimesSmaller: '“Giảm đi {b} lần” khác với bớt đi {b}. Bạn đọc lại đề nhé.',
  slipSmallerNotBigger: 'Giảm đi thì số phải bé lại. Phép tính đó lại làm số lớn lên.',
  slipAskedTimes: 'Đó là phần nhiều hơn. Đề hỏi gấp mấy lần cơ mà.',
  slipAskedMore: 'Đó là số lần gấp. Đề hỏi nhiều hơn bao nhiêu nhé.',
  slipBracketsNeeded: 'Không có dấu ngoặc thì nhân, chia làm trước. Đề bảo làm gì trước nhỉ?',
  slipBracketsGiven: 'Không có dấu ngoặc thì số cuối lại được cộng vào. Cho đi thì phải trừ nhé.',
  slipBracketsFirst: 'Có dấu ngoặc thì phải tính trong ngoặc trước nhé.',
  slipFewerNotMore: 'Giảm đi thì phải ít hơn. Phép tính đó lại làm nhiều lên.',
  slipOneBoxFirst:
    'Bạn tìm xem một hộp có bao nhiêu trước đã. Phép tính đầu tiên phải là phép gì nhỉ?',
  slipOneCrateFirst:
    'Bạn tìm xem một thùng có bao nhiêu trước đã. Phép tính đầu tiên phải là phép gì nhỉ?',
  slipGivenAwayIsLess: 'Cho đi thì phải còn ít hơn. Phép tính đó lại làm nhiều lên.',
  slipSharedIsLess:
    'Chia đều thì mỗi phần phải ít hơn tất cả gộp lại. Phép tính đó lại làm nhiều lên.',
  slipPartIsSmaller: 'Phần chưa biết thì bé hơn tất cả. Phép cộng lại làm số lớn lên.',
  slipTotalIsBigger: 'Tất cả thì phải nhiều hơn từng phần. Phép trừ lại làm số bé đi.',
  slipDividendCheck: 'Bạn thử lấy số vừa chọn chia cho {b} xem có ra {a} không nhé.',
  slipShouldShrink: '“Bớt đi” hay “giảm đi” đều làm số bé lại. Số đó lại lớn hơn {a} rồi.',
  slipShouldGrow: '“Thêm” hay “gấp lên” đều làm số lớn lên. Số đó lại bé hơn {a} rồi.',
} as const;

export const STORY_SLIP_EN: Record<keyof typeof STORY_SLIP_VI, string> = {
  slipPartOfTheStory:
    'That is only part of the problem. Read the story again: what is left to work out?',
  slipMoreOrFewer: 'Read it again: does the second child have more or fewer?',
  slipTellTheStory: 'Read the story again: does that calculation tell the same story?',
  slipTimesIsNotMore: '“{n} times as many” is not the same as {n} more. Read it again.',
  slipBoxesPlusThings:
    'You added boxes to the things inside them. We cannot add two different kinds of things.',
  slipCratesPlusThings:
    'You added crates to the fruit inside them. We cannot add two different kinds of things.',
  slipBagsPlusThings:
    'You added bags to the things inside them. We cannot add two different kinds of things.',
  slipSharingIsNotLess: 'Sharing equally is not the same as taking away. Read it again.',
  slipDividedIsNotFewer: '“Divided by {n}” is not the same as {n} fewer. Read it again.',
  slipTimesSmaller: '“{b} times smaller” is not the same as {b} less. Read it again.',
  slipSmallerNotBigger:
    'Making it smaller gives a smaller number. That calculation makes it bigger.',
  slipAskedTimes: 'That is how many more. The question asks how many times as many.',
  slipAskedMore: 'That is how many times as many. The question asks how many more.',
  slipBracketsNeeded: 'Without brackets, × and ÷ come first. What does the story do first?',
  slipBracketsGiven: 'Without brackets the last number gets added. But it was given away.',
  slipBracketsFirst: 'When there are brackets, work inside them first.',
  slipFewerNotMore: 'The second child has fewer. That calculation gives more.',
  slipOneBoxFirst: 'First find how many are in one box. What should the first step be?',
  slipOneCrateFirst: 'First find how many are in one crate. What should the first step be?',
  slipGivenAwayIsLess: 'Giving away leaves less. That calculation gives more.',
  slipSharedIsLess: 'Sharing gives each part less. That calculation gives more.',
  slipPartIsSmaller: 'The missing part is smaller than the total. Adding makes a bigger number.',
  slipTotalIsBigger: 'The total is bigger than each part. Taking away makes a smaller number.',
  slipDividendCheck: 'Divide your number by {b}: do you get {a}?',
  slipShouldShrink:
    'Taking away or making it smaller gives a smaller number. Yours is bigger than {a}.',
  slipShouldGrow:
    'Adding, or making it a few times as big, gives a bigger number. Yours is smaller than {a}.',
};
