// Unknown-component wrong-answer explanations (unknown-add-sub /
// unknown-mul-div, bare and word-problem forms), split out of
// wrong-answer-strings.ts so that table stops growing. Spread into the
// wrongAnswer namespace (twa) so the same renderer reads them.
export const UNKNOWN_WRONG_ANSWER_VI = {
  // Nhóm 1 — tìm thành phần chưa biết (unknown-add-sub / unknown-mul-div + WP)
  unknownWrongInverseAdd:
    'Bạn cộng {s} với {a} rồi. Muốn tìm số chưa biết, mình làm phép trừ: lấy {s} trừ {a} nhé.',
  unknownWrongInverseMul:
    'Bạn lấy {p} trừ {n} rồi. Muốn tìm số chưa biết, mình làm phép chia: lấy {p} chia cho {n} nhé.',
  unknownWrongInverseDivBoxes:
    'Bạn lấy {p} trừ {q} rồi. Muốn tìm số chưa biết, mình làm phép chia: lấy {p} chia cho {q} nhé.',
  unknownWrongInverseDivShareSub:
    'Bạn lấy {q} trừ {n} rồi. Muốn tìm số bị chia, mình lấy thương nhân với số chia: lấy {q} nhân {n} nhé.',
  unknownWrongInverseDivShareAdd:
    'Bạn cộng {n} với {q} rồi. Muốn tìm số bị chia, mình lấy thương nhân với số chia: lấy {q} nhân {n} nhé.',
  unknownGivenNumberAdd:
    'Số {s} là tổng, bạn còn phải trừ {a} nữa. Mình thử lấy {s} trừ {a} xem bằng mấy nhé.',
  unknownGivenMinuend:
    'Số {s} là số bị trừ, bạn còn phải trừ {a} nữa. Mình thử lấy {s} trừ {a} xem bằng mấy nhé.',
  unknownGivenNumberMul:
    'Số {p} là tích, bạn còn phải chia cho {n} nữa. Mình thử lấy {p} chia cho {n} xem bằng mấy nhé.',
  unknownGivenNumberDivBoxes:
    'Số {q} là thương, bạn còn phải tìm số chia. Mình thử lấy {p} chia cho {q} xem bằng mấy nhé.',
  unknownGivenNumberDivShare:
    'Số {q} là thương, bạn còn phải tìm số bị chia. Mình lấy thương nhân với số chia: lấy {q} nhân {n} xem bằng mấy nhé.',
  unknownGivenDividend:
    'Số {p} là số bị chia, bạn còn phải chia cho {q} nữa. Mình thử lấy {p} chia cho {q} xem bằng mấy nhé.',
  unknownGivenAddend:
    'Bạn điền số {a} rồi, nhưng {a} là số đã cho trong đề. Mình thử lấy {s} trừ {a} xem bằng mấy nhé.',
  unknownGivenFactor:
    'Bạn điền số {n} rồi, nhưng {n} là số đã cho trong đề. Mình thử lấy {p} chia cho {n} xem bằng mấy nhé.',
  unknownGivenDivisorShare:
    'Bạn điền số {n} rồi, nhưng {n} là số đã cho trong đề. Mình thử lấy {n} nhân {q} xem bằng mấy nhé.',
  unknownSubFirstRightSide:
    'Đó là số còn lại sau khi đã trừ {a}. Muốn tìm số lúc đầu, mình thử cộng thêm {a} xem bằng mấy nhé.',
  unknownSubFirstDoubleSub:
    'Bạn trừ {a} thêm một lần nữa rồi. Muốn tìm số lúc đầu thì phải cộng thêm {a}, bạn thử lại nhé.',
  unknownSubFirstGivenA:
    'Số {a} là số trừ đi, bạn còn phải cộng thêm {a} vào {b}. Mình thử lấy {b} cộng {a} xem bằng mấy nhé.',
  unknownPartAddInstead:
    'Bạn cộng {b} với {c} rồi, nhưng chỗ này cần phép nhân. Mình thử lấy {b} nhân {c} xem bằng mấy nhé.',
  unknownPartSubInstead:
    'Bạn lấy {b} trừ {c} rồi, nhưng chỗ này cần phép nhân. Mình thử lấy {b} nhân {c} xem bằng mấy nhé.',
  unknownPartUsedA:
    'Bạn dùng số {a} rồi. Vế phải chỉ có {b} và {c}, mình thử lấy {b} nhân {c} nhé.',
  unknownPartMulInstead:
    'Bạn nhân {a} với {b} rồi, nhưng chỗ này cần phép cộng. Mình thử lấy {a} cộng {b} xem bằng mấy nhé.',
  unknownPartSubInsteadAdd:
    'Bạn lấy {a} trừ {b} rồi, nhưng chỗ này cần phép cộng. Mình thử lấy {a} cộng {b} xem bằng mấy nhé.',
  unknownPartOneAddend:
    'Bạn mới lấy số {a} thôi, còn phải cộng thêm {b} nữa. Mình cộng {a} với {b} xem bằng mấy nhé.',
  unknownForgotStep:
    'Bạn tính xong {b} nhân {c} rồi, còn phải cộng {a} nữa. Mình cộng thêm {a} rồi thử lại nhé.',
  unknownForgotStepSub:
    'Bạn trừ {a} rồi, nhưng phải cộng {a} mới đúng. Mình cộng thêm {a} rồi thử lại nhé.',
  unknownForgotDivide:
    'Bạn tính xong {a} cộng {b} rồi, còn phải chia cho {n} nữa. Mình chia {p} cho {n} rồi thử lại nhé.',
  // Word-problem forms of unknownWrongInverseDivShareSub/Add,
  // unknownGivenNumberDivShare, unknownGivenDivisorShare,
  // unknownPartAddInstead, unknownPartSubInstead, unknownPartUsedA and
  // unknownForgotStep: the story packs b bags of c each (or shares between
  // n friends, q each), so the multiplication reads amount taken × times.
  // Same sentences, factors swapped.
  unknownWrongInverseDivShareSubWp:
    'Bạn lấy {q} trừ {n} rồi. Muốn tìm số chưa biết, mình làm phép nhân: lấy {q} nhân {n} nhé.',
  unknownWrongInverseDivShareAddWp:
    'Bạn cộng {n} với {q} rồi. Muốn tìm số chưa biết, mình làm phép nhân: lấy {q} nhân {n} nhé.',
  unknownGivenNumberDivShareWp:
    'Số {q} là thương, bạn còn phải nhân {q} với {n}. Mình thử lấy {q} nhân {n} xem bằng mấy nhé.',
  unknownGivenDivisorShareWp:
    'Bạn điền số {n} rồi, nhưng {n} là số đã cho trong đề. Mình thử lấy {q} nhân {n} xem bằng mấy nhé.',
  unknownPartAddInsteadWp:
    'Bạn cộng {b} với {c} rồi, nhưng chỗ này cần phép nhân. Mình thử lấy {c} nhân {b} xem bằng mấy nhé.',
  unknownPartSubInsteadWp:
    'Bạn lấy {b} trừ {c} rồi, nhưng chỗ này cần phép nhân. Mình thử lấy {c} nhân {b} xem bằng mấy nhé.',
  unknownPartUsedAWp:
    'Bước này chưa cần số {a}. Bước này chỉ có {b} và {c}, mình thử lấy {c} nhân {b} nhé.',
  unknownForgotStepWp:
    'Bạn tính xong {c} nhân {b} rồi, còn phải cộng {a} nữa. Mình cộng thêm {a} rồi thử lại nhé.',
  unknownGivenPerBoxWp: 'Số ở mỗi hộp là số chia; số hộp mới là thương nhé.',
  unknown1Fallback: 'Bạn thử đặt số vừa tìm vào đề xem có đúng không nhé.',
  unknownPartFallback: 'Bạn tính lại phép tính này từng bước nhé.',
};

export const UNKNOWN_WRONG_ANSWER_EN: Record<keyof typeof UNKNOWN_WRONG_ANSWER_VI, string> = {
  unknownWrongInverseAdd:
    'You added {s} and {a}. To find the unknown number, subtract: try {s} minus {a}.',
  unknownWrongInverseMul:
    'You took {n} away from {p}. To find the unknown number, divide: try {p} divided by {n}.',
  unknownWrongInverseDivBoxes:
    'You took {q} away from {p}. To find the unknown number, divide: try {p} divided by {q}.',
  unknownWrongInverseDivShareSub:
    'You took {n} away from {q}. To find the dividend, multiply the quotient by the divisor: try {q} times {n}.',
  unknownWrongInverseDivShareAdd:
    'You added {n} and {q}. To find the dividend, multiply the quotient by the divisor: try {q} times {n}.',
  unknownGivenNumberAdd:
    '{s} is the total; you still need to take away {a}. Try {s} minus {a} and see what you get.',
  unknownGivenMinuend:
    '{s} is the number you start with; you still need to take away {a}. Try {s} minus {a} and see what you get.',
  unknownGivenNumberMul:
    '{p} is the product; you still need to divide it by {n}. Try {p} divided by {n} and see what you get.',
  unknownGivenNumberDivBoxes:
    '{q} is the quotient; you still need to find the divisor. Try {p} divided by {q} and see what you get.',
  unknownGivenNumberDivShare:
    '{q} is the quotient; you still need to find the dividend. Multiply the quotient by the divisor: try {q} times {n} and see what you get.',
  unknownGivenDividend:
    '{p} is the dividend; you still need to divide it by {q}. Try {p} divided by {q} and see what you get.',
  unknownGivenAddend:
    'You wrote {a}, but {a} is already in the question. Try {s} minus {a} and see what you get.',
  unknownGivenFactor:
    'You wrote {n}, but {n} is already in the question. Try {p} divided by {n} and see what you get.',
  unknownGivenDivisorShare:
    'You wrote {n}, but {n} is already in the question. Try {n} times {q} and see what you get.',
  unknownSubFirstRightSide:
    'That is what is left after taking away {a}. To find the starting number, try adding {a} back and see what you get.',
  unknownSubFirstDoubleSub:
    'You took away {a} one more time. To find the starting number you need to add {a} back — try again.',
  unknownSubFirstGivenA:
    'The number {a} is what gets taken away; you still need to add {a} to {b}. Try {b} plus {a} and see what you get.',
  unknownPartAddInstead:
    'You added {b} and {c}, but this part needs a multiplication. Try {b} times {c} and see what you get.',
  unknownPartSubInstead:
    'You took {c} away from {b}, but this part needs a multiplication. Try {b} times {c} and see what you get.',
  unknownPartUsedA: 'You used {a}. The right side only has {b} and {c}; try {b} times {c}.',
  unknownPartMulInstead:
    'You multiplied {a} by {b}, but this part needs an addition. Try {a} plus {b} and see what you get.',
  unknownPartSubInsteadAdd:
    'You took {b} away from {a}, but this part needs an addition. Try {a} plus {b} and see what you get.',
  unknownPartOneAddend:
    'You only took {a}; you still need to add {b} as well. Try {a} plus {b} and see what you get.',
  unknownForgotStep: 'You worked out {b} times {c}; now add {a} as well. Add {a}, then try again.',
  unknownForgotStepSub: 'You took away {a}, but you need to add {a}. Add {a}, then try again.',
  unknownForgotDivide:
    'You worked out {a} plus {b}; now divide by {n} as well. Divide {p} by {n}, then try again.',
  unknownWrongInverseDivShareSubWp:
    'You took {n} away from {q}. To find the unknown number, multiply: try {q} times {n}.',
  unknownWrongInverseDivShareAddWp:
    'You added {n} and {q}. To find the unknown number, multiply: try {q} times {n}.',
  unknownGivenNumberDivShareWp:
    '{q} is the quotient; you still need to multiply {q} by {n}. Try {q} times {n} and see what you get.',
  unknownGivenDivisorShareWp:
    'You wrote {n}, but {n} is already in the question. Try {q} times {n} and see what you get.',
  unknownPartAddInsteadWp:
    'You added {b} and {c}, but this part needs a multiplication. Try {c} times {b} and see what you get.',
  unknownPartSubInsteadWp:
    'You took {c} away from {b}, but this part needs a multiplication. Try {c} times {b} and see what you get.',
  unknownPartUsedAWp:
    'This step does not need {a} yet. This step only has {b} and {c}; try {c} times {b}.',
  unknownForgotStepWp:
    'You worked out {c} times {b}; now add {a} as well. Add {a}, then try again.',
  unknownGivenPerBoxWp: 'The number in each box is the divisor; boxes are the quotient.',
  unknown1Fallback: 'Put your number into the question and check whether it fits.',
  unknownPartFallback: 'Work out this calculation again, step by step.',
};
