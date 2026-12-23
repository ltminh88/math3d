// Wrong-answer explanations for the dial-scale questions, spread into the wrongAnswer namespace.
// No sentence holds a number: the numbers of these questions are the answers themselves.
export const KILOGRAM_WRONG_ANSWER_VI = {
  kgNumberBeside: 'Bạn đọc số ở vạch bên cạnh rồi. Nhìn kĩ xem đầu kim chỉ đúng vào vạch nào nhé.',
  kgPrintedNumber: 'Đó là số ghi ở gần kim thôi. Bạn đếm từng vạch nhỏ, từ số kim vừa đi qua nhé.',
  kgOneTickOff: 'Bạn đếm lệch một vạch rồi. Đếm lại từng vạch nhỏ, từ số kim vừa đi qua nhé.',
  kgToldNotRead: 'Số đó ghi trong đề bài rồi. Câu này cần đọc số mà kim chỉ trên mặt cân nhé.',
  kgReadAgain: 'Bạn nhìn lại đầu kim màu đỏ, xem kim chỉ vào vạch nào trên mặt cân nhé.',
  kgReadOnlyMore: 'Đó mới là số đọc trên mặt cân. Hỏi nặng hơn bao nhiêu thì còn phải trừ nữa nhé.',
  kgReadOnlyBasket:
    'Đó là cân nặng của cả giỏ lẫn quả. Bạn còn phải trừ đi cân nặng của chiếc giỏ rỗng nhé.',
  kgReadOnlyPet: 'Đó là cân nặng của cả hai. Bạn còn phải trừ đi cân nặng của riêng bạn nhỏ nhé.',
  kgAddedMore: 'Bạn cộng hai số rồi. Hỏi nặng hơn bao nhiêu thì mình lấy số lớn trừ số bé nhé.',
  kgAddedParts:
    'Bạn làm phép cộng rồi. Số trên mặt cân đã tính cả hai phần, nên mình phải trừ nhé.',
  kgToldAgain: 'Số đó đề bài cho sẵn rồi. Bạn lấy số đọc trên mặt cân trừ đi số đó nhé.',
  kgSubtractAgain: 'Bạn tính lại nhé: lấy số đọc trên mặt cân trừ đi số cho trong đề bài.',
};

export const KILOGRAM_WRONG_ANSWER_EN: Record<keyof typeof KILOGRAM_WRONG_ANSWER_VI, string> = {
  kgNumberBeside:
    'That is the number at the next mark. Look closely: which mark does the needle touch?',
  kgPrintedNumber:
    'That number is only near the needle. Count the small marks from the number it just passed.',
  kgOneTickOff:
    'You are one mark off. Count the small marks again from the number the needle just passed.',
  kgToldNotRead: 'That number is already in the story. Here, read the number the needle shows.',
  kgReadAgain: 'Look at the tip of the red needle again: which mark on the dial does it touch?',
  kgReadOnlyMore: 'That is only the number on the dial. To find how much heavier, subtract next.',
  kgReadOnlyBasket:
    'That is the basket and the fruit together. You still have to take away the empty basket.',
  kgReadOnlyPet:
    'That is both of them together. You still have to take away the child’s own weight.',
  kgAddedMore: 'You added. To see how much heavier, take the smaller number away from the bigger.',
  kgAddedParts: 'You added. The dial already shows both parts together, so take one part away.',
  kgToldAgain:
    'That number is given in the story. Take it away from the number you read on the dial.',
  kgSubtractAgain:
    'Work it out again: the number on the dial, take away the number given in the story.',
};
