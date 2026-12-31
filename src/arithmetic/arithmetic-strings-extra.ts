// Arithmetic extra strings (M2, M7, M8 question variety): second situations for the
// mul/div word problems, the bare add/sub, chain and table skills, and the large
// mul/div calculations. Merged into the arithmetic strings table; the en mirror
// must carry exactly the same keys as vi.
export const arithmeticExtraStrings = {
  vi: {
    // R328 B2: "xếp các {item}" — the bare "xếp {item}" reads as one item.
    wpMulRows: '{name} xếp các {item} thành {n} hàng, mỗi hàng có {per} {item}.',
    askRowsTotal: 'Hỏi {name} xếp được tất cả bao nhiêu {item}?',
    wpDivPlates: '{name} có {a} {item}. {name} chia đều vào {b} đĩa.',
    askEachPlate: 'Hỏi mỗi đĩa có bao nhiêu {item}?',
    owner_mother: 'Mẹ',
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
    // M7 second shapes for the bare add/sub, chain and table-fact skills.
    mentalCheck: '{name} nhẩm: {expr} = {shown}.',
    isNameMentalTrue: 'Bạn {name} nhẩm đúng hay sai?',
    chainShopBuyBuy:
      'Nhà sách có {a} quyển vở. Nhà sách nhập thêm {b} quyển, sau đó nhập thêm {c} quyển nữa.',
    chainShopBuySell:
      'Nhà sách có {a} quyển vở. Nhà sách nhập thêm {b} quyển, sau đó bán đi {c} quyển.',
    chainShopSellBuy:
      'Nhà sách có {a} quyển vở. Nhà sách bán đi {b} quyển, sau đó nhập thêm {c} quyển.',
    chainShopSellSell:
      'Nhà sách có {a} quyển vở. Nhà sách bán đi {b} quyển, sau đó bán thêm {c} quyển nữa.',
    askShopAfterBuy: 'Sau khi nhập thêm {b} quyển, nhà sách có bao nhiêu quyển vở?',
    askShopAfterSell: 'Sau khi bán đi {b} quyển, nhà sách còn bao nhiêu quyển vở?',
    askShopFinal: 'Cuối cùng nhà sách có bao nhiêu quyển vở?',
    askShopFinalLeft: 'Cuối cùng nhà sách còn lại bao nhiêu quyển vở?',
    missingDigitSmudge:
      '{name} đã làm đúng phép tính dưới đây, nhưng vở bị dính nước nên nhòe mất một chữ số: {equation}',
    askSmudgedDigit: 'Chữ số bị nhòe là chữ số nào?',
    numberLineFrogBack1: 'Chú ếch đứng ở số {start} trên tia số rồi nhảy lùi {j1}.',
    numberLineFrogBack2:
      'Chú ếch đứng ở số {start} trên tia số rồi nhảy lần lượt: lùi {j1}, lùi {j2}.',
    numberLineFrogBack3:
      'Chú ếch đứng ở số {start} trên tia số rồi nhảy lần lượt: lùi {j1}, lùi {j2}, lùi {j3}.',
    numberLineFrogForward1: 'Chú ếch đứng ở số {start} trên tia số rồi nhảy tiến {j1}.',
    numberLineFrogForward2:
      'Chú ếch đứng ở số {start} trên tia số rồi nhảy lần lượt: tiến {j1}, tiến {j2}.',
    numberLineFrogForward3:
      'Chú ếch đứng ở số {start} trên tia số rồi nhảy lần lượt: tiến {j1}, tiến {j2}, tiến {j3}.',
    askFrogLanding: 'Chú ếch dừng lại ở số nào?',
    matchMailbox:
      'Mỗi lá thư ghi một phép tính, mỗi hộp thư ghi một số. Hãy bỏ mỗi lá thư vào hộp thư có số bằng kết quả của phép tính.',
    matchMailboxPrompt: 'Chạm một lá thư, rồi chạm hộp thư của nó.',
    chainCheck: '{name} tính: {expr} = {shown}.',
    zeroOnePlatesOne: '{name} bày {n} cái đĩa, mỗi đĩa có 1 quả cam.',
    askPlatesOranges: 'Hỏi trên các đĩa có tất cả bao nhiêu quả cam?',
    zeroOneRingToss: 'Chơi ném vòng, {name} ném {n} lượt, lượt nào cũng được 0 điểm.',
    askRingTossPoints: 'Hỏi {name} được tất cả bao nhiêu điểm?',
    zeroOneOneBox: '{name} có {n} cái bánh, xếp hết vào 1 cái hộp.',
    askOneBoxCakes: 'Hỏi trong hộp có bao nhiêu cái bánh?',
    cmpCandyBags:
      'Tổ Một mang đến {g1} túi kẹo, mỗi túi có {p1} cái kẹo. Tổ Hai mang đến {g2} túi kẹo, mỗi túi có {p2} cái kẹo.',
    askTeamMoreCandy: 'Tổ nào mang nhiều kẹo hơn, hay hai tổ bằng nhau?',
    cmpCakePlates:
      'Tổ Một bày {g1} đĩa bánh, mỗi đĩa có {p1} cái. Tổ Hai bày {g2} đĩa bánh, mỗi đĩa có {p2} cái.',
    askTeamMoreCakes: 'Tổ nào có nhiều bánh hơn, hay hai tổ bằng nhau?',
    cmpFlowerVases:
      'Tổ Một cắm {g1} lọ hoa, mỗi lọ có {p1} bông. Tổ Hai cắm {g2} lọ hoa, mỗi lọ có {p2} bông.',
    askTeamMoreFlowers: 'Tổ nào có nhiều bông hoa hơn, hay hai tổ bằng nhau?',
    optTeamOne: 'Tổ Một',
    optTeamTwo: 'Tổ Hai',
    optTeamsEqual: 'Hai tổ bằng nhau',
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
    askRowsTotal: 'How many {item} does {name} line up in all?',
    wpDivPlates: '{name} has {a} {item}. {name} puts them equally on {b} plates.',
    askEachPlate: 'How many {item} are on each plate?',
    owner_mother: 'Mum',
    wpDivGroups:
      '{name} has {a} {item}. {name} packs them into bags. Each bag holds up to {b} {item}.',
    askGroups: 'What is the smallest number of bags that can hold them all?',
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
    mentalCheck: '{name} works it out in their head: {expr} = {shown}.',
    isNameMentalTrue: 'Did {name} get it right or wrong?',
    chainShopBuyBuy:
      'A bookshop has {a} notebooks. It takes in {b} more notebooks, then takes in {c} more.',
    chainShopBuySell:
      'A bookshop has {a} notebooks. It takes in {b} more notebooks, then sells {c} notebooks.',
    chainShopSellBuy:
      'A bookshop has {a} notebooks. It sells {b} notebooks, then takes in {c} more notebooks.',
    chainShopSellSell: 'A bookshop has {a} notebooks. It sells {b} notebooks, then sells {c} more.',
    askShopAfterBuy: 'After taking in {b} more, how many notebooks does the bookshop have?',
    askShopAfterSell: 'After selling {b}, how many notebooks does the bookshop have left?',
    askShopFinal: 'In the end, how many notebooks does the bookshop have?',
    askShopFinalLeft: 'In the end, how many notebooks are left?',
    missingDigitSmudge:
      '{name} got this calculation right, but water smudged one digit in the notebook: {equation}',
    askSmudgedDigit: 'Which digit was smudged?',
    numberLineFrogBack1: 'A frog sits on {start} on the number line, then jumps back {j1}.',
    numberLineFrogBack2:
      'A frog sits on {start} on the number line, then jumps back {j1}, back {j2}.',
    numberLineFrogBack3:
      'A frog sits on {start} on the number line, then jumps back {j1}, back {j2}, back {j3}.',
    numberLineFrogForward1: 'A frog sits on {start} on the number line, then jumps forward {j1}.',
    numberLineFrogForward2:
      'A frog sits on {start} on the number line, then jumps forward {j1}, forward {j2}.',
    numberLineFrogForward3:
      'A frog sits on {start} on the number line, then jumps forward {j1}, forward {j2}, forward {j3}.',
    askFrogLanding: 'Which number does the frog stop on?',
    matchMailbox:
      'Each letter shows a calculation and each mailbox shows a number. Put every letter in the mailbox whose number is its result.',
    matchMailboxPrompt: 'Tap a letter, then tap its mailbox.',
    chainCheck: '{name} worked out: {expr} = {shown}.',
    zeroOnePlatesOne: '{name} sets out {n} plates with 1 orange on each plate.',
    askPlatesOranges: 'How many oranges are on the plates in all?',
    zeroOneRingToss: 'Playing ring toss, {name} has {n} turns and scores 0 points every turn.',
    askRingTossPoints: 'How many points does {name} score in all?',
    zeroOneOneBox: '{name} has {n} cakes and packs them all into 1 box.',
    askOneBoxCakes: 'How many cakes are in the box?',
    cmpCandyBags:
      'Team One brings {g1} bags of sweets with {p1} in each bag. Team Two brings {g2} bags with {p2} in each bag.',
    askTeamMoreCandy: 'Which team brings more sweets, or do both have the same?',
    cmpCakePlates:
      'Team One sets out {g1} plates of cakes with {p1} on each plate. Team Two sets out {g2} plates with {p2} on each plate.',
    askTeamMoreCakes: 'Which team has more cakes, or do both have the same?',
    cmpFlowerVases:
      'Team One fills {g1} vases with {p1} flowers in each vase. Team Two fills {g2} vases with {p2} flowers in each vase.',
    askTeamMoreFlowers: 'Which team has more flowers, or do both have the same?',
    optTeamOne: 'Team One',
    optTeamTwo: 'Team Two',
    optTeamsEqual: 'Both teams have the same',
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
