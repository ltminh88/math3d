// Second situations for the M6 numbers/rounding skills: the same numbers, steps
// and answers as the legacy item, only the story changes — two school libraries,
// two communes, two stadiums, house numbers on a street, book pages, village
// populations, and a named child rounding a number. Plain records merged into the
// numbers strings table; own wording, numbers grouped at render time.
export const numbersStringsExtra = {
  vi: {
    compareBooks: 'Thư viện trường A có {a} quyển sách, thư viện trường B có {b} quyển sách.',
    comparePop: 'Xã A có {a} người, xã B có {b} người.',
    compareSeats: 'Sân vận động A có {a} chỗ ngồi, sân vận động B có {b} chỗ ngồi.',
    sequenceHouses: 'Số nhà trên dãy phố: {a}, {b}, ?, {d}.',
    sequenceHousesTwoGaps: 'Số nhà trên dãy phố: {a}, ? (ô A), {c}, ? (ô B).',
    neighborsPage: 'Quyển sách đang mở ở trang {n}.',
    neighborsPageTrio: 'Ba trang liên tiếp của quyển sách: {a}, {b}, ?',
    orderPopAsc: 'Số dân của các xã là: {list} người. Sắp xếp theo thứ tự tăng dần.',
    orderPopDesc: 'Số dân của các xã là: {list} người. Sắp xếp theo thứ tự giảm dần.',
    orderPopMaxMin: 'Số dân của các xã là: {list} người.',
    orderPopDigits: 'Dùng các chữ số {digits} để lập số dân của một xã.',
    roundWhichPlaceName: 'Bạn {name} làm tròn số {n} thành {r}.',
    expandReverse: 'Tổng {sum} là số nào?',
  },
  en: {
    compareBooks: 'School library A has {a} books, school library B has {b} books.',
    comparePop: 'Commune A has {a} people, commune B has {b} people.',
    compareSeats: 'Stadium A has {a} seats, stadium B has {b} seats.',
    sequenceHouses: 'The house numbers on the street: {a}, {b}, ?, {d}.',
    sequenceHousesTwoGaps: 'The house numbers on the street: {a}, ? (box A), {c}, ? (box B).',
    neighborsPage: 'The book is open at page {n}.',
    neighborsPageTrio: 'Three pages in a row in the book: {a}, {b}, ?',
    orderPopAsc:
      'The populations of the communes are: {list} people. Order them from smallest to largest.',
    orderPopDesc:
      'The populations of the communes are: {list} people. Order them from largest to smallest.',
    orderPopMaxMin: 'The populations of the communes are: {list} people.',
    orderPopDigits: 'Use the digits {digits} to make the population of a commune.',
    roundWhichPlaceName: '{name} rounds {n} to {r}.',
    expandReverse: 'Which number is the sum {sum}?',
  },
};
