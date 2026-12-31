// What the slip behind a wrong button sounds like: clocks, the calendar, units of time.
export const TIME_SLIP_VI = {
  slipEarliestFirst: 'Bạn tìm giờ sớm nhất trong ngày trước, rồi mới đến giờ tiếp theo nhé.',
  slipOnlyFebruary: 'Chỉ tháng 2 mới có 28 hoặc 29 ngày thôi. Bạn xem lại tháng trong đề nhé.',
  slipMonthOnKnuckles: 'Bạn đếm các tháng trên nắm tay: chỗ gồ lên là tháng có 31 ngày nhé.',
  slipFebruaryIsShort: 'Tháng 2 ngắn hơn mọi tháng khác. Bạn nghĩ lại nhé.',
  slipLeapYear:
    'Cứ bốn năm lại có một năm tháng 2 dài thêm một ngày. Bạn xem lại năm trong đề nhé.',
  slipWeekdayColumn:
    'Bạn tìm ô ngày {d} trên tờ lịch, rồi nhìn thẳng lên đầu cột xem là thứ mấy nhé.',
  slipDaysInclusive: 'Bạn đếm cả ngày {d1} rồi. Đếm từ ngày hôm sau thôi nhé.',
  slipHandsSwapped: 'Bạn đổi nhầm hai kim rồi. Kim ngắn chỉ giờ, kim dài chỉ phút nhé.',
  slipHourNotYet: 'Kim ngắn chưa chạm số tiếp theo thì vẫn còn ở giờ trước đó nhé.',
  slipWholeHourGone: 'Nhìn lại kim ngắn nhé: đã trôi qua trọn một giờ chưa?',
  slipEndPastTwelve: 'Kim dài đi qua số 12 thì giờ cũng phải đổi theo nhé.',
  slipStartPastTwelve: 'Đếm lùi qua số 12 thì giờ cũng phải lùi theo nhé.',
  slipEndIsLater: 'Kết thúc thì phải muộn hơn lúc bắt đầu. Bạn đếm tới, đừng đếm lùi nhé.',
  slipStartIsEarlier: 'Bắt đầu thì phải sớm hơn lúc kết thúc. Bạn đếm lùi lại nhé.',
  slipHoursInDay: 'Một ngày có bao nhiêu giờ nhỉ? Bạn nhớ lại rồi tính nhé.',
  slipMinutesInHour: 'Một giờ có bao nhiêu phút nhỉ? Bạn nhớ lại rồi tính nhé.',
  slipDaysInWeek: 'Một tuần có mấy ngày nhỉ? Bạn nhớ lại rồi tính nhé.',
  slipMonthsInYear: 'Một năm có mấy tháng nhỉ? Bạn nhớ lại rồi tính nhé.',
  slipSecondPartToo: 'Bạn mới đổi được phần đầu. Còn phần sau nữa, nhớ cộng thêm vào nhé.',
  slipSameUnitFirst: 'Hai số đó khác đơn vị, chưa cộng được. Bạn đổi về cùng một đơn vị trước nhé.',
  slipSmallerUnitTimes: 'Đổi sang đơn vị bé thì phải nhân, không phải cộng nhé.',
} as const;

export const TIME_SLIP_EN: Record<keyof typeof TIME_SLIP_VI, string> = {
  slipEarliestFirst: 'Find the earliest time of the day first, then the next one.',
  slipOnlyFebruary: 'Only February has 28 or 29 days. Check the month again.',
  slipMonthOnKnuckles: 'Count the months on your knuckles: the bumps are the months with 31 days.',
  slipFebruaryIsShort: 'February is shorter than every other month. Think again.',
  slipLeapYear: 'Every four years February gets one extra day. Check the year again.',
  slipWeekdayColumn: 'Find {d} on the calendar, then look straight up to the top of that column.',
  slipDaysInclusive: 'You counted day {d1} too. Start counting from the next day.',
  slipHandsSwapped:
    'You mixed up the two hands. The short one shows the hour, the long one the minutes.',
  slipHourNotYet:
    'The short hand has not reached the next number yet, so it is still the hour before.',
  slipWholeHourGone: 'Look at the short hand again: has a whole hour gone by?',
  slipEndPastTwelve: 'When the long hand passes 12, the hour changes too.',
  slipStartPastTwelve: 'Counting back past 12, the hour goes back too.',
  slipEndIsLater: 'The end comes after the start. Count forwards, not back.',
  slipStartIsEarlier: 'The start comes before the end. Count back.',
  slipHoursInDay: 'How many hours are in a day? Remember that first, then work it out.',
  slipMinutesInHour: 'How many minutes are in an hour? Remember that first, then work it out.',
  slipDaysInWeek: 'How many days are in a week? Remember that first, then work it out.',
  slipMonthsInYear: 'How many months are in a year? Remember that first, then work it out.',
  slipSecondPartToo: 'You changed only the first part. Add the second part on too.',
  slipSameUnitFirst: 'Those two numbers have different units. Change them to the same unit first.',
  slipSmallerUnitTimes: 'To change to a smaller unit you multiply, not add.',
};
