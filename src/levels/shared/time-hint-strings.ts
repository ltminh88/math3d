// The next move for the time questions that count minutes, look a date up or change a unit (vi
// source, en mirror), merged into the reasoning table in reasoning-round-strings.ts. Numbers are
// said in words. "1 giờ = … phút" and "… ngày = … tuần" do not name the fact: it would be the
// answer, or could be.
export const TIME_HINT_STRINGS = {
  vi: {
    planElapsed: 'Theo kim dài từ giờ đầu tới giờ sau: đi qua mỗi số là thêm năm phút nhé.',
    planEndTime: 'Đọc giờ trên đồng hồ trước, rồi cho kim dài đi tiếp: mỗi số là thêm năm phút.',
    planStartTime: 'Đọc giờ trên đồng hồ trước, rồi cho kim dài đi lùi: mỗi số là bớt năm phút.',
    lookTwoDates: 'Tìm cả hai ngày trên tờ lịch trước nhé: chúng ở cùng một tháng.',
    planFindWeekday: 'Tìm ngày đó trên tờ lịch, rồi nhìn lên đầu cột xem là thứ mấy nhé.',
    planCountDays: 'Đặt tay vào ngày đầu, nhảy từng ngày tới ngày sau, đếm số lần nhảy nhé.',
    planOneHour: 'Kim dài quay hết một vòng là một giờ. Vòng đó có bao nhiêu vạch phút nhỉ?',
    planOneDay: 'Một ngày kim ngắn quay hai vòng. Mỗi vòng mười hai giờ, hai vòng là mấy giờ?',
    planOneWeek: 'Kể tên từng ngày, từ thứ Hai đến Chủ nhật, rồi đếm xem có mấy ngày nhé.',
    planOneYear: 'Kể tên từng tháng, từ tháng Một tới hết năm, rồi đếm xem có mấy tháng nhé.',
    planHoursToMinutes: 'Một giờ là sáu mươi phút, nên lấy sáu mươi nhân với số giờ nhé.',
    planDaysToHours: 'Một ngày là hai mươi tư giờ, nên lấy số đó nhân với số ngày nhé.',
    planWeeksToDays: 'Một tuần là bảy ngày, nên lấy bảy nhân với số tuần nhé.',
    planYearsToMonths: 'Một năm là mười hai tháng, nên lấy mười hai nhân với số năm nhé.',
    planHoursAndMinutes:
      'Một giờ là sáu mươi phút. Đổi số giờ ra phút, rồi cộng thêm số phút còn lại.',
    planDaysAndHours: 'Một ngày là hai mươi tư giờ. Đổi số ngày ra giờ, rồi cộng số giờ còn lại.',
    planWeeksAndDays: 'Một tuần là bảy ngày. Đổi số tuần ra ngày, rồi cộng thêm số ngày còn lại.',
    planYearsAndMonths:
      'Một năm là mười hai tháng. Đổi số năm ra tháng, rồi cộng số tháng còn lại.',
    planMinutesToHours:
      'Một giờ là sáu mươi phút. Cộng dần từng giờ tới khi đủ số phút đề cho nhé.',
    planHoursToDays: 'Một ngày là hai mươi tư giờ. Cộng dần từng ngày tới khi đủ số giờ đề cho.',
    planDaysToWeeks: 'Cộng dần từng tuần tới khi đủ số ngày đề cho, rồi đếm xem được mấy tuần nhé.',
    planMonthsToYears: 'Một năm là mười hai tháng. Cộng dần từng năm tới khi đủ số tháng đề cho.',
  },
  en: {
    planElapsed: 'Follow the long hand from the first time on: each number is five more minutes.',
    planEndTime: 'Read the clock, then move the long hand on: each number is five more minutes.',
    planStartTime:
      'Read the clock, then move the long hand back: each number is five minutes less.',
    lookTwoDates: 'Find both dates on the calendar first: they are in the same month.',
    planFindWeekday: 'Find that date on the calendar, then look up at the top of its column.',
    planCountDays: 'Put a finger on the first day, hop day by day to the last, and count the hops.',
    planOneHour: 'In an hour the long hand goes once around. How many minute marks is that?',
    planOneDay: 'A day is two rounds of the short hand, twelve hours each. How many is that?',
    planOneWeek: 'Say the days from Monday to Sunday, then count how many there are.',
    planOneYear: 'Say the months from January to the end of the year, then count them.',
    planHoursToMinutes: 'An hour has sixty minutes, so multiply sixty by the number of hours.',
    planDaysToHours: 'A day has twenty-four hours, so multiply that by the number of days.',
    planWeeksToDays: 'A week has seven days, so multiply seven by the number of weeks.',
    planYearsToMonths: 'A year has twelve months, so multiply twelve by the number of years.',
    planHoursAndMinutes:
      'An hour has sixty minutes. Change the hours to minutes, then add the rest.',
    planDaysAndHours: 'A day has twenty-four hours. Change the days to hours, then add the rest.',
    planWeeksAndDays: 'A week has seven days. Change the weeks to days, then add the rest.',
    planYearsAndMonths: 'A year has twelve months. Change the years to months, then add the rest.',
    planMinutesToHours: 'An hour has sixty minutes. Add hour by hour until you reach that number.',
    planHoursToDays: 'A day has twenty-four hours. Add day by day until you reach that number.',
    planDaysToWeeks: 'Add week by week until you reach that number of days, then count the weeks.',
    planMonthsToYears: 'A year has twelve months. Add year by year until you reach that number.',
  },
} as const;
