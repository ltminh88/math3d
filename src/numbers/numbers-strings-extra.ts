// Second situations for the M6 numbers/rounding skills: the same numbers, steps
// and answers as the legacy item, only the story changes — two school libraries,
// two communes, two stadiums, house numbers in an alley, book pages, district
// populations, and a named child rounding a number. Plain records merged into the
// numbers strings table; own wording, numbers grouped at render time.
export const numbersStringsExtra = {
  vi: {
    compareBooks:
      'Thư viện trường A có {a} quyển sách, thư viện trường B có {b} quyển sách. {a} ☐ {b}',
    compareBooksExpr:
      'Thư viện trường A có {a} quyển sách, thư viện trường B có {expr} quyển sách. {a} ☐ {expr}',
    comparePop: 'Xã A có {a} người, xã B có {b} người. {a} ☐ {b}',
    compareSeats: 'Sân vận động A có {a} chỗ ngồi, sân vận động B có {b} chỗ ngồi. {a} ☐ {b}',
    compareSeatsExpr:
      'Sân vận động A có {a} chỗ ngồi, sân vận động B có {expr} chỗ ngồi. {a} ☐ {expr}',
    sequenceHouses: 'Số nhà trong ngõ: {a}, {b}, ?, {d}.',
    sequenceHousesTwoGaps: 'Số nhà trong ngõ: {a}, ? (ô A), {c}, ? (ô B).',
    neighborsPage: 'Quyển sách đang mở ở trang {n}.',
    neighborsPageTrio: 'Ba trang liên tiếp của quyển sách: {a}, {b}, ?',
    askPrevPage: 'Trang liền trước là trang nào?',
    askNextPage: 'Trang liền sau là trang nào?',
    askMissingPage: 'Trang còn thiếu là trang nào?',
    orderPopAsc: 'Số dân của các huyện là: {list} người. Sắp xếp theo thứ tự tăng dần.',
    orderPopDesc: 'Số dân của các huyện là: {list} người. Sắp xếp theo thứ tự giảm dần.',
    orderPopMaxMin: 'Số dân của các huyện là: {list} người.',
    orderPopDigits:
      'Số dân của một huyện là số có năm chữ số gồm các chữ số {digits}. Huyện đó có nhiều nhất bao nhiêu người? Ít nhất bao nhiêu người?',
    roundWhichPlaceName: 'Bạn {name} làm tròn số {n} thành {r}.',
    expandReverse: 'Tổng {sum} là số nào?',
  },
  en: {
    compareBooks: 'School library A has {a} books, school library B has {b} books. {a} ☐ {b}',
    compareBooksExpr:
      'School library A has {a} books, school library B has {expr} books. {a} ☐ {expr}',
    comparePop: 'Commune A has {a} people, commune B has {b} people. {a} ☐ {b}',
    compareSeats: 'Stadium A has {a} seats, stadium B has {b} seats. {a} ☐ {b}',
    compareSeatsExpr: 'Stadium A has {a} seats, stadium B has {expr} seats. {a} ☐ {expr}',
    sequenceHouses: 'The house numbers in the alley: {a}, {b}, ?, {d}.',
    sequenceHousesTwoGaps: 'The house numbers in the alley: {a}, ? (box A), {c}, ? (box B).',
    neighborsPage: 'The book is open at page {n}.',
    neighborsPageTrio: 'Three pages in a row in the book: {a}, {b}, ?',
    askPrevPage: 'What is the page just before?',
    askNextPage: 'What is the page just after?',
    askMissingPage: 'What is the missing page?',
    orderPopAsc:
      'The populations of the districts are: {list} people. Order them from smallest to largest.',
    orderPopDesc:
      'The populations of the districts are: {list} people. Order them from largest to smallest.',
    orderPopMaxMin: 'The populations of the districts are: {list} people.',
    orderPopDigits:
      'The population of a district is a five-digit number made of the digits {digits}. How many people can there be at most? At least?',
    roundWhichPlaceName: '{name} rounds {n} to {r}.',
    expandReverse: 'Which number is the sum {sum}?',
  },
};
