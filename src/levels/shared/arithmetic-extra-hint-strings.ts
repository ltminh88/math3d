// Hint sentences for the factor-pair, grid, reduce-times, bracket and three-number
// arithmetic forms, merged into the arithmetic hint table.
export const ARITHMETIC_EXTRA_HINT_STRINGS = {
  vi: {
    lookFactorPair: 'Tính từng phép nhân, rồi so tích với số trong đề nhé.',
    planFactorPair: 'Phép nào nhân xong đúng bằng số trong đề thì chọn phép đó nhé.',
    lookGridRead: 'Đọc hàng và cột của ô: hàng cho một số, cột cho số kia nhé.',
    planGridRead: 'Nhân số ở đầu hàng với số ở đầu cột để ra số trong ô nhé.',
    lookReduceWp: '“Giảm đi mấy lần” là phép chia: lấy số đã cho chia cho số lần.',
    planReduceWp: 'Đặt tính chia, chia từ hàng cao nhất nhé.',
    lookBracket: 'Có ngoặc thì tính trong ngoặc trước, rồi mới tính bên ngoài nhé.',
    planBracket: 'Số trong ngoặc là số tròn nghìn: tính theo nghìn cho nhanh nhé.',
    lookThreeAdd: 'Cộng ba số: cộng hai số đầu trước, rồi cộng số còn lại nhé.',
    lookThreeSub: 'Trừ lần lượt: số đầu trừ số thứ hai, rồi trừ tiếp số thứ ba nhé.',
    planThreeCalc: 'Đặt tính thẳng cột, tính từ hàng đơn vị, nhớ hoặc vay cho đúng nhé.',
  },
  en: {
    lookFactorPair: 'Work out each multiplication, then compare the product with the story.',
    planFactorPair: 'Pick the multiplication whose product is exactly the story number.',
    lookGridRead: 'Read the row and column of the cell: each gives one number.',
    planGridRead: 'Multiply the row number by the column number for the cell.',
    lookReduceWp: '“Times smaller” means divide: the amount divided by the times.',
    planReduceWp: 'Set out the division and divide from the highest place.',
    lookBracket: 'Brackets first, then work out the part outside them.',
    planBracket: 'The bracket numbers are round thousands: count in thousands.',
    lookThreeAdd: 'Adding three numbers: add the first two, then the last one.',
    lookThreeSub: 'Subtract in turn: first take away second, then take away third.',
    planThreeCalc: 'Line the columns up, ones first, carrying or borrowing right.',
  },
} as const;
