// Hints for reading a dial scale (pure): rung 2 says where to look, rung 3 what to do there. None of
// them holds a number, because the only numbers on this picture are the reading and its neighbours.
// They join the tables of workshop-form-hints.ts and workshop-hint-strings.ts.

const vi = {
  h2DialNeedle: 'Nhìn đầu kim màu đỏ: kim chỉ đúng vào vạch nào trên mặt cân?',
  h3DialNumber: 'Mỗi vạch là một ki-lô-gam. Đọc số ghi ngay ở vạch mà kim chỉ nhé.',
  h3DialCountOn: 'Mỗi vạch là một ki-lô-gam. Đếm tiếp từ số mà kim vừa đi qua nhé.',
  h2DialMore: 'Một số đọc trên mặt cân, một số ghi trong đề bài. So hai số đó nhé.',
  h3DialMore: 'Hơn nhau bao nhiêu thì làm phép trừ: lấy số lớn trừ số bé.',
  h2DialFruit: 'Trên cân có cả giỏ và quả, nhưng câu này chỉ hỏi phần quả thôi.',
  h3DialFruit: 'Lấy cân nặng của cả giỏ quả trừ đi cân nặng của chiếc giỏ rỗng.',
  h2DialPet: 'Trên cân có cả bạn nhỏ và con vật, nhưng câu này chỉ hỏi con vật thôi.',
  h3DialPet: 'Lấy cân nặng của cả hai trừ đi cân nặng của riêng bạn nhỏ.',
};

const en: Record<keyof typeof vi, string> = {
  h2DialNeedle: 'Look at the tip of the red needle: which mark on the dial does it touch?',
  h3DialNumber: 'Each mark is one kilogram. Read the number at the mark the needle touches.',
  h3DialCountOn: 'Each mark is one kilogram. Count on from the number the needle just passed.',
  h2DialMore: 'One number is on the dial, the other is in the story. Compare the two.',
  h3DialMore: 'To see how much heavier, subtract: the bigger number minus the smaller one.',
  h2DialFruit: 'The basket is on the scale too, but the question is only about the fruit.',
  h3DialFruit: 'Take the weight of the empty basket away from the weight on the dial.',
  h2DialPet: 'The child is on the scale too, but the question is only about the pet.',
  h3DialPet: 'Take the weight of the child alone away from the weight on the dial.',
};

export const DIAL_HINT_STRINGS = { vi, en };

type DialHints = Readonly<Record<string, readonly [look: keyof typeof vi, plan: keyof typeof vi]>>;

const READ_ON: DialHints[string] = ['h2DialNeedle', 'h3DialCountOn'];

export const DIAL_HINTS_BY_QUESTION: DialHints = {
  askKg: READ_ON,
  askKgBasket: READ_ON,
  askKgBoth: READ_ON,
  askKgMore: ['h2DialMore', 'h3DialMore'],
  askKgFruit: ['h2DialFruit', 'h3DialFruit'],
  askKgPet: ['h2DialPet', 'h3DialPet'],
};

/** The stories of the small dial, which prints every number: nothing to count on there. */
export const DIAL_HINTS_BY_STORY: DialHints = {
  'kgShop/askKg': ['h2DialNeedle', 'h3DialNumber'],
  'kgChild/askKg': ['h2DialNeedle', 'h3DialNumber'],
};
