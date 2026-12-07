// Arithmetic extra strings (M2, M8 question variety): second situations for the
// mul/div word problems and the large mul/div calculations. Merged into the arithmetic strings table; the en mirror
// must carry exactly the same keys as vi.
export const arithmeticExtraStrings = {
  vi: {
    // R328 B2: "xếp các {item}" — the bare "xếp {item}" reads as one item.
    wpMulRows: '{name} xếp các {item} thành {n} hàng, mỗi hàng có {per} {item}.',
    wpDivPlates: '{name} có {a} {item}. {name} chia đều vào {b} đĩa.',
    askEachPlate: 'Hỏi mỗi đĩa có bao nhiêu {item}?',
    // R328 B1: the groups form packs into bags with a capacity — a round-up
    // into "groups" reads wrong (the last group holds only the remainder).
    // "Chia hết" also reads as "divisible by", so it is gone entirely.
    wpDivGroups: '{name} có {a} {item}. {name} xếp vào các túi, mỗi túi đựng được {b} {item}.',
    askGroups: 'Hỏi cần ít nhất bao nhiêu túi để đựng hết?',
    askFullGroups: 'Hỏi đựng đầy được bao nhiêu túi?',
    // R331 NB1: collective owners for mul-2d-1d-wp, with a mid-sentence form
    // ("thư viện" after "Hỏi", "Thư viện" at the start of the story).
    owner_library: 'Thư viện',
    owner_library_mid: 'thư viện',
    owner_shop: 'Cửa hàng',
    owner_shop_mid: 'cửa hàng',
    owner_class_a: 'Lớp 3A',
    owner_class_a_mid: 'lớp 3A',
    owner_class_b: 'Lớp 3B',
    owner_class_b_mid: 'lớp 3B',
    owner_class_c: 'Lớp 3C',
    owner_class_c_mid: 'lớp 3C',
    // M8: second shapes of the large mul/div calculations (mul-div-check-forms.ts).
    checkFindDividend: 'Tìm số bị chia: □ : {b} = {a}.',
    askDividend: 'Số bị chia là số nào?',
    divDigitsFirst: 'Cho phép chia {a} : {b}.',
    askQuotientDigits: 'Chưa cần tính hết, thương có mấy chữ số?',
    digitsLabel: '{n} chữ số',
    digitsLabelOne: '1 chữ số',
    askQuotientNow: 'Bây giờ bạn tính xem thương bằng bao nhiêu?',
    divRemPick: 'Bốn bạn cùng tính {a} : {b} và ra bốn kết quả khác nhau.',
    askRightResult: 'Kết quả nào đúng?',
    quotRemLabel: '{q} (dư {r})',
    reduceTimesOp: 'Giảm {a} {unit} đi {b} lần thì được bao nhiêu {unit}?',
    askWhichCalc: 'Để tìm kết quả, ta làm phép tính nào?',
    askResultUnit: 'Kết quả là bao nhiêu {unit}?',
  },
  en: {
    wpMulRows: '{name} lines up {item} in {n} rows, with {per} {item} in each row.',
    wpDivPlates: '{name} has {a} {item}. {name} shares them equally among {b} plates.',
    askEachPlate: 'How many {item} are on each plate?',
    wpDivGroups: '{name} has {a} {item}. {name} packs them into bags, with {b} {item} in each bag.',
    askGroups: 'How many bags are needed at least to hold them all?',
    askFullGroups: 'How many bags are filled completely?',
    owner_library: 'The library',
    owner_library_mid: 'the library',
    owner_shop: 'The shop',
    owner_shop_mid: 'the shop',
    owner_class_a: 'Class 3A',
    owner_class_a_mid: 'class 3A',
    owner_class_b: 'Class 3B',
    owner_class_b_mid: 'class 3B',
    owner_class_c: 'Class 3C',
    owner_class_c_mid: 'class 3C',
    checkFindDividend: 'Find the dividend: □ : {b} = {a}.',
    askDividend: 'Which number is the dividend?',
    divDigitsFirst: 'Here is a division: {a} : {b}.',
    askQuotientDigits: 'Before working it all out: how many digits does the quotient have?',
    digitsLabel: '{n} digits',
    digitsLabelOne: '1 digit',
    askQuotientNow: 'Now work it out: what is the quotient?',
    divRemPick: 'Four friends work out {a} : {b} and get four different results.',
    askRightResult: 'Which result is right?',
    quotRemLabel: '{q} (remainder {r})',
    reduceTimesOp: 'Make {a} {unit} {b} times smaller. How many {unit} is that?',
    askWhichCalc: 'Which calculation finds the result?',
    askResultUnit: 'How many {unit} is the result?',
  },
};
