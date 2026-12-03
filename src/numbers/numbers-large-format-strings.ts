// Large-number form strings (Math plan Phase 7): neighbours runs, stated-step
// sequences, the number line, compare with a sum, the missing digit that makes a
// comparison true, digit cards and the digit riddle. Plain records merged into the
// numbers strings table; own wording, numbers grouped at render time.
export const numbersLargeFormatStrings = {
  vi: {
    consecutiveFromFirst: 'Viết tiếp hai số để được ba số liên tiếp: {a}, ? (ô A), ? (ô B).',
    consecutiveToLast: 'Điền hai số còn thiếu để được ba số liên tiếp: ? (ô A), ? (ô B), {c}.',
    sequenceStepUp: 'Trong dãy số sau, mỗi số hơn số đứng trước {step} đơn vị: {seq}.',
    sequenceStepDown: 'Trong dãy số sau, mỗi số kém số đứng trước {step} đơn vị: {seq}.',
    numberLineRead: 'Các vạch trên tia số cách đều nhau.',
    askTickLabel: 'Vạch {label} ứng với số nào?',
    compareSum: 'So sánh: {expr} và {b}.',
    missingDigitCompare: 'Thay dấu ? bằng một chữ số để có: {a} {sign} {b}.',
    askAllDigits: 'Những chữ số nào thay được? Chọn tất cả.',
    digitCards:
      'Có bốn tấm thẻ ghi các chữ số {digits}. Xếp cả bốn tấm thẻ thành một số có bốn chữ số.',
    askCardsLargest: 'Số lớn nhất xếp được là số nào?',
    askCardsSmallest: 'Số bé nhất xếp được là số nào?',
    digitRiddle:
      'Tớ là một số có năm chữ số. Chữ số hàng {p1} của tớ là {d1}, chữ số hàng {p2} là {d2}. Các chữ số còn lại đều là {k}.',
    askWhichNumber: 'Tớ là số nào?',
  },
  en: {
    consecutiveFromFirst:
      'Write the next two numbers to make three in a row: {a}, ? (box A), ? (box B).',
    consecutiveToLast:
      'Fill in the two missing numbers to make three in a row: ? (box A), ? (box B), {c}.',
    sequenceStepUp: 'In this sequence each number is {step} more than the one before: {seq}.',
    sequenceStepDown: 'In this sequence each number is {step} less than the one before: {seq}.',
    numberLineRead: 'The marks on the number line are evenly spaced.',
    askTickLabel: 'Which number is at mark {label}?',
    compareSum: 'Compare: {expr} and {b}.',
    missingDigitCompare: 'Replace ? with one digit so that: {a} {sign} {b}.',
    askAllDigits: 'Which digits work? Choose them all.',
    digitCards:
      'Four cards show the digits {digits}. Put all four cards together to make a four-digit number.',
    askCardsLargest: 'What is the largest number you can make?',
    askCardsSmallest: 'What is the smallest number you can make?',
    digitRiddle:
      'I am a five-digit number. My {p1} digit is {d1} and my {p2} digit is {d2}. All my other digits are {k}.',
    askWhichNumber: 'Which number am I?',
  },
} as const;
