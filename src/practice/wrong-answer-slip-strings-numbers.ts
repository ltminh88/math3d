// What the slip behind a wrong button sounds like: signs, whole numbers, bank notes, fractions.
// A remark never states the answer; it names the slip and the next thing to look at.
export const NUMBER_SLIP_VI = {
  slipUnitsFirst: 'Hai số đo khác đơn vị. Bạn đổi về cùng một đơn vị rồi mới so nhé.',
  slipNotEqual: 'Dấu = chỉ dùng khi hai số bằng nhau. Bạn so lại từng chữ số nhé.',
  slipSignOpens: 'Dấu < và > luôn mở về phía số lớn hơn. Số nào lớn hơn nhỉ?',
  slipEachTeam: 'Bạn tính riêng mỗi tổ có tất cả bao nhiêu trước, rồi mới so nhé.',
  slipTimesFirstSide:
    'Bên nào không có ngoặc thì làm nhân, chia trước rồi mới cộng, trừ. Tính lại từng bên nhé.',
  slipTimesFirst: 'Có cả nhân, chia lẫn cộng, trừ thì làm nhân, chia trước nhé.',
  slipReadEachDigit:
    'Gần giống rồi, nhưng có chỗ chưa khớp. Bạn đọc lại từng chữ số, từ trái sang phải nhé.',
  slipDigitsSwapped: 'Đủ chữ số rồi, nhưng có chỗ bị đổi cho nhau. Bạn đọc từ trái sang phải nhé.',
  slipZeroLeftOut: 'Bạn bỏ sót một chữ số 0 rồi. Số này có mấy chữ số nhỉ?',
  slipExpandAddUp: 'Bạn thử cộng các số đó lại xem có ra đúng {n} không nhé.',
  slipRiddleCheck: 'Bạn soi lại từng chữ số của số mình chọn xem có đúng hàng đề cho không nhé.',
  slipNoteZeroMore: 'Bạn đọc thừa một chữ số 0 rồi. Đếm lại số 0 in trên tờ tiền nhé.',
  slipNoteZeroLess: 'Bạn đọc thiếu một chữ số 0 rồi. Đếm lại số 0 in trên tờ tiền nhé.',
  slipNoteRead: 'Không phải tờ đó. Bạn đọc số in trên tờ tiền từ trái sang phải nhé.',
  slipNoteExchange: 'Bạn đếm thêm từng tờ {small} đồng cho tới khi đủ {big} đồng nhé.',
  slipFracUnderLine: 'Bạn xem lại số nằm dưới dấu gạch: đó là số phần bằng nhau đấy.',
  slipFracWords: 'Chữ đứng sau chữ “phần” cho biết số nằm dưới dấu gạch. Bạn đọc lại nhé.',
  slipFracCountPicked:
    'Bạn đếm xem hình mình chọn được chia thành mấy phần bằng nhau, rồi so với đề nhé.',
  slipFracCountShaded: 'Bạn đếm lại xem hình được chia thành mấy phần bằng nhau nhé.',
  slipFracSwapped: 'Bạn đổi chỗ hai số rồi. Số phần chia ra phải nằm dưới dấu gạch nhé.',
  slipFracTwoParts: 'Hình đó tô màu hai phần rồi. Đề chỉ hỏi một phần thôi nhé.',
  slipFracPartsDiffer:
    'Hình đó có phần to, phần nhỏ. Bạn tìm hình chia thành các phần bằng nhau nhé.',
  slipFracSameSize: 'Bạn nhìn kĩ xem: các phần của hình có to bằng nhau không?',
} as const;

export const NUMBER_SLIP_EN: Record<keyof typeof NUMBER_SLIP_VI, string> = {
  slipUnitsFirst: 'The units are different. Change both to the same unit, then compare.',
  slipNotEqual: 'Use = only when both numbers are the same. Compare the digits again.',
  slipSignOpens: 'The open side of < or > faces the bigger number. Which number is bigger?',
  slipEachTeam: 'Work out how many each team has in all first, then compare.',
  slipTimesFirstSide: 'Where there are no brackets, do × and ÷ first. Work out each side again.',
  slipTimesFirst: 'With × or ÷ and + or − together, do × and ÷ first.',
  slipReadEachDigit:
    'Close, but not every digit matches. Read again, digit by digit from the left.',
  slipDigitsSwapped: 'The digits are right, but two have changed places. Read from left to right.',
  slipZeroLeftOut: 'You left out a zero. How many digits does this number have?',
  slipExpandAddUp: 'Add those numbers up: do you get {n}?',
  slipRiddleCheck: 'Check your number digit by digit: is each one in the place the riddle says?',
  slipNoteZeroMore: 'You read one zero too many. Count the zeros printed on the note again.',
  slipNoteZeroLess: 'You read one zero too few. Count the zeros printed on the note again.',
  slipNoteRead: 'Not that one. Read the number printed on the note from left to right.',
  slipNoteExchange: 'Count up in {small} dong notes until you reach {big} dong.',
  slipFracUnderLine:
    'Look at the number under the line again: it says how many equal parts there are.',
  slipFracWords: 'The words tell you the number under the line. Read them again.',
  slipFracCountPicked:
    'Count the equal parts in the picture you chose, then read the fraction again.',
  slipFracCountShaded: 'Count again: how many equal parts is the shape split into?',
  slipFracSwapped:
    'The two numbers have changed places. The number of equal parts goes under the line.',
  slipFracTwoParts: 'That picture has two parts coloured. The question asks for one part only.',
  slipFracPartsDiffer: 'That picture has big and small parts. Find one split into equal parts.',
  slipFracSameSize: 'Look closely: are all the parts the same size?',
};
