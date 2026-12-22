// Texts of the old levels' reasoning round (vi source, en mirror): the panel, and the hint ladder
// per skill (built in reasoning-round-hints.ts) — 1 encourage, 2 the picture ("sơ đồ đoạn
// thẳng"), 3 the strategy plus the current step's operation with "?".
import { defineStrings } from '../../i18n/i18n';
import { TIME_HINT_STRINGS } from './time-hint-strings';

export const trr = defineStrings('reasoningRound', {
  vi: {
    badge: 'Thử thách suy luận',
    hint: 'Gợi ý',
    wrong: 'Chưa đúng rồi, bạn thử lại nhé. Bấm Gợi ý nếu cần!',
    correct: 'Giỏi quá! Bạn đã giải xong thử thách.',
    revealed: 'Không sao đâu! Mình đã điền đáp án rồi, mình làm tiếp nhé.',
    stepRight: 'Đúng rồi! Làm tiếp bước sau nhé.',
    reward: '+{xp} XP',
    encourage: 'Đọc lại đề thật chậm nhé. Bài cho biết gì? Bài hỏi gì?',
    thisStep: 'Bước này: {op}',
    opDivRem: '{total} : {per} = ? (dư ?)',
    lookWp:
      'Vẽ sơ đồ đoạn thẳng nhé. Mỗi bạn là một đoạn. Gấp mấy lần thì vẽ bấy nhiêu đoạn bằng nhau.',
    lookTimesCompare:
      'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài. Đoạn dài gồm mấy đoạn bằng đoạn ngắn?',
    lookCompare: 'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài.',
    planTimesAdd:
      'Tìm số của bạn thứ hai trước, bằng phép nhân. Sau đó cộng thêm số của bạn thứ nhất.',
    planDivideAdd:
      'Tìm số của bạn thứ hai trước, bằng phép chia. Sau đó cộng thêm số của bạn thứ nhất.',
    planMoreLessTotal: 'Tìm số của bạn thứ hai trước. Sau đó cộng số của cả hai bạn.',
    lookUnit: 'Các phần bằng nhau. Tìm một phần trước, rồi mới tính số phần mà bài hỏi nhé.',
    planUnit: 'Chia đều để tìm một phần trước. Sau đó nhân với số phần mà bài hỏi.',
    planTimesCompare: 'Hỏi “gấp mấy lần” thì lấy số lớn chia cho số bé, không làm phép trừ.',
    planMoreCompare: 'Hỏi “nhiều hơn bao nhiêu” thì lấy số lớn trừ đi số bé.',
    lookPattern: 'Mỗi số hơn số đứng trước bao nhiêu? Đó là bước đếm.',
    planPattern: 'Lấy số đứng trước cộng thêm bước đếm là ra số tiếp theo.',
    lookDiv: 'Lấy tất cả chia cho số ở mỗi phần. Số dư luôn bé hơn số chia.',
    planFloor: 'Thương là số phần chia được. Số dư là số còn thừa.',
    planCeil: 'Còn thừa dù chỉ một bạn thì cũng cần thêm một xe nữa đấy!',
    lookUnknown: 'Muốn tìm thừa số, lấy tích chia cho thừa số kia.',
    planUnknown: 'Thử lại nhé: thay số vừa tìm vào dấu ?, xem hai bên có bằng nhau không.',
    lookUnknownDigit: 'Ô trống chỉ là một chữ số. Số đã cho nhân với mấy thì ra tích?',
    planUnknownDigit: 'Thử lần lượt từng chữ số từ bé đến lớn, nhân xong thì so với tích nhé.',
    lookExpr: 'Có ngoặc thì tính trong ngoặc trước. Nhân, chia trước; cộng, trừ sau.',
    planExpr: 'Tính phần làm trước rồi viết kết quả vào. Sau đó tính tiếp từ trái sang phải.',
    lookClaim: 'Bạn tự tính lại, rồi so với số bạn Nam nói.',
    planClaim: 'Hai số khác nhau thì bạn Nam nói sai. Hãy điền số bạn vừa tính.',
    lookAny: 'Xem kĩ lại từng chữ, từng số trong bài. Điều gì giúp bạn trả lời câu hỏi?',
    planAny: 'Thử làm từng bước một. Xong mỗi bước thì kiểm tra lại nhé.',
    lookPolyline: 'Độ dài đường gấp khúc bằng tổng độ dài các đoạn thẳng của nó.',
    lookCollinear:
      'Ba điểm thẳng hàng khi cả ba cùng nằm trên một đường thẳng. Thử đặt thước qua ba điểm xem.',
    planGeo: 'Chỉ tay vào từng điểm, từng cạnh trên hình, rồi đọc lại câu hỏi nhé.',
    lookClock: 'Kim ngắn chỉ giờ, kim dài chỉ phút. Nhìn kim ngắn trước nhé.',
    planClock: 'Đọc giờ theo kim ngắn. Rồi đếm phút theo kim dài: mỗi số là thêm năm phút.',
    lookElapsed: 'Bắt đầu từ giờ lúc đầu, đếm thêm dần từng chút tới giờ lúc sau nhé.',
    lookCalendar: 'Đếm lần lượt từng ngày, từng tháng. Đừng bỏ sót ngày nào nhé.',
    lookTimeUnit: 'Nhớ lại xem: một giờ có bao nhiêu phút, một ngày có bao nhiêu giờ? Rồi đổi nhé.',
    lookFindDividend: 'Muốn tìm số bị chia, ta lấy thương nhân với số chia.',
    lookFindDivisor: 'Muốn tìm số chia, ta lấy số bị chia chia cho thương.',
    lookOtherSide: 'Tính bên không có dấu ? trước. Có kết quả rồi mới tìm số còn thiếu.',
    planAddOtherSide: 'Cộng hàng đơn vị trước, có hàng chục thì cộng tiếp hàng chục nhé.',
    lookLeftToRight: 'Chỉ có phép cộng và phép trừ thì tính lần lượt từ trái sang phải.',
    lookElapsedBack: 'Từ giờ kết thúc, đếm lùi dần cho đủ số phút trong bài nhé.',
    lookKem: '“Kém” là chưa tới giờ đó: còn thiếu mấy phút nữa mới tới.',
    planKemRead: 'Đọc giờ mà kim ngắn sắp tới, rồi đếm xem kim dài còn mấy phút nữa tới số 12.',
    planKemSet: 'Đặt lùi lại một giờ. Rồi từ số 12, lùi kim dài cho đủ số phút kém.',
    planSetClock: 'Đặt kim ngắn theo giờ trước. Rồi đặt kim dài: mỗi số là thêm năm phút.',
    look24h: 'Mặt đồng hồ chỉ có 12 số. Xem đề nói buổi sáng, buổi chiều hay buổi tối nhé.',
    plan24h: 'Đọc giờ trên đồng hồ. Nếu là buổi chiều, buổi tối thì cộng thêm 12.',
    lookDigitalOrder: 'So số giờ trước, số bé hơn thì sớm hơn. Giờ bằng nhau thì so số phút.',
    planDigitalOrder: 'Tìm giờ sớm nhất trước. Rồi tìm giờ sớm nhất trong các giờ còn lại.',
    lookWeekYear: 'Nhớ lại xem: một tuần có mấy ngày, một năm có mấy tháng? Rồi đổi nhé.',
    lookMonthLength: 'Đếm tháng trên nắm tay: chỗ lồi là tháng dài, chỗ lõm ngắn hơn một ngày.',
    planMonthLength:
      'Tháng Một ở chỗ lồi đầu, hết tay thì về lại chỗ đó. Riêng tháng Hai ngắn nhất.',
    lookFebruary: 'Tháng Hai ngắn nhất trong năm. Năm nhuận thì tháng Hai có thêm một ngày.',
    planLeapYear: 'Lấy hai chữ số cuối của năm chia cho 4. Chia hết thì đó là năm nhuận.',
    planFindDividend:
      'Đặt tính nhân, nhân lần lượt từ hàng đơn vị, có nhớ thì nhớ sang hàng bên trái. Rồi tìm số đó trong các đáp án.',
    lookQuotientDigits:
      'So sánh chữ số đầu tiên của số bị chia với số chia. Nếu bé hơn số chia thì phải lấy hai chữ số đầu để chia, nên thương ít hơn số bị chia một chữ số.',
    planQuotientDigits:
      'Chia lần lượt từ trái sang phải. Mỗi lần chia viết một chữ số vào thương, kể cả chữ số 0.',
    lookRemCheck: 'Số dư luôn bé hơn số chia. Kết quả nào có số dư không bé hơn số chia là sai.',
    planRemCheck:
      'Thử lại từng kết quả: lấy thương nhân với số chia, rồi cộng số dư, phải ra đúng số bị chia. Số dư còn phải bé hơn số chia nữa.',
    lookReduceTimes:
      '“Giảm đi một số lần” khác với “giảm đi một số đơn vị”. Nhớ lại xem mỗi kiểu làm phép tính gì nhé.',
    planReduceTimes: '“Giảm đi mấy lần” thì ngược lại với “gấp lên mấy lần”.',
    ...TIME_HINT_STRINGS.vi,
  },
  en: {
    badge: 'Thinking challenge',
    hint: 'Hint',
    wrong: 'Not quite, try again. Press Hint if you need it!',
    correct: 'Brilliant! You solved the challenge.',
    revealed: 'That’s okay! The answer is filled in; let’s keep going.',
    stepRight: 'Right! On to the next step.',
    reward: '+{xp} XP',
    encourage: 'Take your time and read it again: what do you know, what is asked?',
    thisStep: 'This step: {op}',
    opDivRem: '{total} : {per} = ? (remainder ?)',
    lookWp: 'Draw a bar model: each person is a bar; “n times as many” is n equal bars.',
    lookTimesCompare:
      'Draw a bar model: each number is a bar, and the bigger number gets the longer bar. How many small bars make the big bar?',
    lookCompare:
      'Draw a bar model: each number is a bar, and the bigger number gets the longer bar.',
    planTimesAdd: 'Find the second amount first (multiply), then add the first amount.',
    planDivideAdd: 'Find the second amount first (divide), then add the first amount.',
    planMoreLessTotal: 'Find the second amount first, then add the two amounts together.',
    lookUnit: 'Each part is the same. Find one part first, then work out the parts asked for.',
    planUnit:
      'Share equally to find one part first, then multiply by the number of parts asked for.',
    planTimesCompare:
      '“How many times” means dividing the big number by the small one, not subtracting.',
    planMoreCompare: '“How many more” means taking the small number from the big one.',
    lookPattern: 'See how much each number grows from the one before: that is the step.',
    planPattern: 'Add the step to the number before to get the next one.',
    lookDiv:
      'Share equally: divide the whole by the size of each part. The remainder is always smaller than the divisor.',
    planFloor: 'The quotient is the number of full parts. The remainder is what is left.',
    planCeil: 'Even one child left over needs one more car!',
    lookUnknown: 'The missing factor = the product divided by the other factor.',
    planUnknown: 'Check: put your number in place of ? and see if both sides match.',
    lookUnknownDigit: 'The box hides one digit. The given number times what makes the product?',
    planUnknownDigit: 'Try the digits from small to big. Multiply, then compare with the product.',
    lookExpr: 'Brackets first; then × and :, then + and −.',
    planExpr: 'Write down the part you work out first, then go on from left to right.',
    lookClaim: 'Work it out yourself and compare with what Nam says.',
    planClaim: 'If they differ the sentence is false: put in the result you worked out.',
    lookAny: 'Look again at every word and number. Which of them helps you answer?',
    planAny: 'Go one step at a time, and check each step when it is done.',
    lookPolyline: 'The length of a broken line is the sum of the lengths of its segments.',
    lookCollinear:
      'Three points are in a line when one straight line goes through all three. Try a ruler.',
    planGeo: 'Point at each point and each side of the picture, then read the question again.',
    lookClock:
      'The short hand shows the hour, the long hand the minutes. Read the short hand first.',
    planClock:
      'Read the hour from the short hand, then count the minutes on the long hand: five for each number.',
    lookElapsed: 'Start at the first time and count on, bit by bit, to the later time.',
    lookCalendar: 'Count the days and months one by one. Do not skip any.',
    lookTimeUnit: 'Remember: how many minutes in an hour, how many hours in a day? Then convert.',
    lookFindDividend: 'To find the dividend, multiply the quotient by the divisor.',
    lookFindDivisor: 'To find the divisor, divide the dividend by the quotient.',
    lookOtherSide: 'Work out the side without the ? first. Then find the missing number.',
    planAddOtherSide: 'Add the ones first. If there are tens, add the tens next.',
    lookLeftToRight: 'With only + and −, work from left to right.',
    lookElapsedBack: 'Start at the end time and count back all the minutes in the problem.',
    lookKem: 'That hour has not come yet: some minutes are still missing.',
    planKemRead:
      'Read the hour the short hand is about to reach. Then count the minutes left to 12.',
    planKemSet: 'Set the hour before it. Then move the long hand back from 12 by those minutes.',
    planSetClock:
      'Set the short hand to the hour first. Then the long hand: five minutes for each number.',
    look24h: 'The clock face stops at 12. Does the problem say morning, afternoon or evening?',
    plan24h: 'Read the clock. If it is afternoon or evening, add 12 to the hour.',
    lookDigitalOrder:
      'Compare the hours first: the smaller is earlier. Same hour? Compare the minutes.',
    planDigitalOrder: 'Find the earliest time first. Then the earliest of the times left.',
    lookWeekYear: 'Remember: how many days in a week, how many months in a year? Then convert.',
    lookMonthLength:
      'Count the months on your fist: a bump is a long month, a dip is one day shorter.',
    planMonthLength:
      'January is the first bump; after the last bump, go back to it. February is the shortest.',
    lookFebruary: 'February is the shortest month. In a leap year it has one more day.',
    planLeapYear: 'Divide the last two digits of the year by 4. No remainder: a leap year.',
    planFindDividend:
      'Set out the multiplication and work from the ones, carrying to the left. Then find that number among the answers.',
    lookQuotientDigits:
      'Compare the first digit of the dividend with the divisor. If it is smaller, divide the first two digits instead, so the quotient has one digit fewer than the dividend.',
    planQuotientDigits:
      'Divide from left to right. Each step puts one digit in the quotient, even a 0.',
    lookRemCheck:
      'The remainder is always smaller than the divisor. A result whose remainder is not smaller is wrong.',
    planRemCheck:
      'Check each result: multiply the quotient by the divisor, add the remainder, and you must get the dividend. The remainder must also be smaller than the divisor.',
    lookReduceTimes:
      '“Make n times smaller” is not “take away n”. Remember which calculation each one needs.',
    planReduceTimes: '“n times smaller” is the opposite of “n times bigger”.',
    ...TIME_HINT_STRINGS.en,
  },
});

export type ReasoningStringKey = Parameters<typeof trr>[0];
