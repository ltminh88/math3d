// Hint sentences for reading a fraction, reading one cell of a table and the shopping stories
// (vi source, en mirror), merged into the mixed hint table in mixed-hint-strings.ts. The game
// writes a fraction with a slash ("1/7"), so its numbers stand before and after, not on top
// and below.

export const READ_AND_BUY_HINT_STRINGS = {
  vi: {
    lookFracReadSymbol: 'Đọc số trước dấu gạch, rồi đọc “phần”, rồi đọc số sau dấu gạch.',
    planFracReadSymbol:
      'Số sau dấu gạch cho biết chia thành mấy phần. Câu nào nói đúng số phần đó?',
    lookFracWriteWords: '“Một phần mấy” là chia đều thành mấy phần, rồi lấy ra một phần.',
    planFracWriteWords: 'Số phần lấy ra đứng trước dấu gạch, số phần chia đều đứng sau nhé.',
    lookTableCell: 'Tên các cột nằm ở hàng trên cùng. Tìm đúng tên có trong câu hỏi nhé.',
    planTableCell: 'Đặt ngón tay vào tên cột đó, kéo thẳng xuống rồi đọc số.',
    lookTableCellRow: 'Bảng có hai hàng số. Tìm đúng hàng trước, rồi tìm đúng cột nhé.',
    planTableCellRow: 'Một ngón ở tên hàng, một ngón ở tên cột. Đọc số ở chỗ hai ngón gặp nhau.',
    lookMoneySaveDays: 'Ngày nào cũng bỏ vào số tiền như nhau. Mấy ngày thì gấp lên bấy nhiêu lần.',
    planMoneySaveDays: 'Lấy số tiền bỏ vào một ngày nhân với số ngày nhé.',
    lookMoneyTwoKinds: 'Có hai loại đồ. Tính tiền loại thứ nhất, rồi tính tiền loại thứ hai.',
    planMoneyTwoKinds: 'Mỗi loại: lấy giá một món nhân với số món. Rồi cộng hai số tiền lại nhé.',
    lookMoneyLeft: 'Tiền còn lại là tiền lúc đầu bớt đi tiền phải trả.',
    planMoneyLeft: 'Lấy số tiền lúc đầu trừ đi số tiền vừa tính ở bước trước nhé.',
  },
  en: {
    lookFracReadSymbol: 'Read the number before the slash first, then the number after it.',
    planFracReadSymbol:
      'Look at the number after the slash. Which words say that many equal parts?',
    lookFracWriteWords: 'These words mean: split into equal parts, then take just one of them.',
    planFracWriteWords: 'The part you take goes before the slash, the number of parts after it.',
    lookTableCell: 'The column names are in the top row. Find the one in the question.',
    planTableCell: 'Put a finger on that name, slide straight down and read the number.',
    lookTableCellRow: 'There are two rows of numbers. Find the right row, then the right column.',
    planTableCellRow: 'One finger on the row name, one on the column name: read where they meet.',
    lookMoneySaveDays: 'The same amount goes in every day, so the days say how many times.',
    planMoneySaveDays: 'Multiply the money for one day by the number of days.',
    lookMoneyTwoKinds: 'There are two kinds of things. Work out the money for each kind first.',
    planMoneyTwoKinds: 'For each kind, multiply the price by how many. Then add the two amounts.',
    lookMoneyLeft: 'The money left is the starting money minus the money to pay.',
    planMoneyLeft: 'Take the amount from the step before away from the money at the start.',
  },
} as const;
