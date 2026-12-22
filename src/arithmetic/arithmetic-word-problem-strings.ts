// Arithmetic word-problem strings: the add/sub and mul/div story frames and the item nouns,
// split out of arithmetic-strings.ts (file size). Merged into the arithmetic
// strings table; the en mirror must carry exactly the same keys as vi.
export const arithmeticWordProblemStrings = {
  vi: {
    wpAddHave: '{name} có {a} {item}. {name} mua thêm {b} {item}.',
    wpSubGive: '{name} có {a} {item}. {name} cho bạn {b} {item}.',
    wpSubGiveOut: '{name} có {a} {item}. {name} xuất đi {b} {item}.',
    wpSubGiveLend: '{name} có {a} {item}. {name} cho mượn {b} {item}.',
    // A class is its own pupils, so it gives to children elsewhere, not "to its pupils".
    wpSubGiveHandout: '{name} có {a} {item}. {name} tặng các bạn vùng cao {b} {item}.',
    wpTwoStepAdd: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi mua thêm {c} {item}.',
    wpTwoStepLeft: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi cho bạn {c} {item}.',
    wpTwoStepLeftOut: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi xuất đi {c} {item}.',
    wpTwoStepLeftLend: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi cho mượn {c} {item}.',
    wpTwoStepLeftHandout:
      '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi tặng các bạn vùng cao {c} {item}.',
    // What grows is harvested and what a factory ships is produced: none of
    // these owners buys its own goods.
    wpAddHaveHarvest: '{name} có {a} {item}. {name} thu hoạch thêm {b} {item}.',
    wpTwoStepAddHarvest:
      '{name} có {a} {item}. {name} thu hoạch thêm {b} {item}, rồi thu hoạch thêm {c} {item}.',
    wpTwoStepLeftHarvest:
      '{name} có {a} {item}. {name} thu hoạch thêm {b} {item}, rồi bán đi {c} {item}.',
    wpStartUnknownAddHarvest: '{name} thu hoạch thêm {b} {item}, bây giờ có {c} {item}.',
    wpAddHaveProduce: '{name} có {a} {item}. {name} sản xuất thêm {b} {item}.',
    wpTwoStepAddProduce:
      '{name} có {a} {item}. {name} sản xuất thêm {b} {item}, rồi sản xuất thêm {c} {item}.',
    wpTwoStepLeftProduce:
      '{name} có {a} {item}. {name} sản xuất thêm {b} {item}, rồi xuất đi {c} {item}.',
    wpStartUnknownAddProduce: '{name} sản xuất thêm {b} {item}, bây giờ có {c} {item}.',
    wpStartUnknownSubLend: '{name} cho mượn {b} {item}, bây giờ còn {c} {item}.',
    wpStartUnknownSubOut: '{name} xuất đi {b} {item}, bây giờ còn {c} {item}.',
    wpSubGiveUse: '{name} có {a} {item}. {name} đã dùng {b} {item}.',
    wpTwoStepLeftUse: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi dùng {c} {item}.',
    wpStartUnknownSubUse: '{name} đã dùng {b} {item}, bây giờ còn {c} {item}.',
    // Phase 8 (anti-repeat): sell contexts (home / market) + the new one-step frames.
    wpSubGiveSell: '{name} có {a} {item}. {name} bán đi {b} {item}.',
    wpTwoStepLeftSell: '{name} có {a} {item}. {name} mua thêm {b} {item}, rồi bán đi {c} {item}.',
    wpMissingAddend: '{name} có {a} {item}. {name} muốn có tất cả {c} {item}.',
    wpStartUnknownAdd: '{name} mua thêm {b} {item}, bây giờ có {c} {item}.',
    wpStartUnknownSub: '{name} cho bạn {b} {item}, bây giờ còn {c} {item}.',
    wpStartUnknownSubHandout: '{name} tặng các bạn vùng cao {b} {item}, bây giờ còn {c} {item}.',
    wpStartUnknownSubSell: '{name} bán đi {b} {item}, bây giờ còn {c} {item}.',
    wpCompare: '{name} có {a} {item}. {name2} có {b} {item}.',
    item_marble: 'viên bi',
    item_candy: 'cái kẹo',
    item_flower: 'bông hoa',
    item_book: 'quyển sách',
    item_notebook: 'quyển vở',
    item_pen: 'cái bút',
    item_cake: 'cái bánh',
    item_apple: 'quả táo',
    item_fish: 'con cá',
    item_orange: 'quả cam',
    item_ball: 'quả bóng',
    item_pencil: 'cây bút chì',
    item_banana: 'quả chuối',
    item_mango: 'quả xoài',
    item_chicken: 'con gà',
    item_eraser: 'cục tẩy',
    item_crayon: 'cây bút sáp',
    item_minute: 'phút',
    item_meter: 'm',
    item_ml: 'ml',
    item_gram: 'g',
    item_riceKg: 'kg gạo',
    item_story: 'quyển truyện',
    item_milkBox: 'hộp sữa',
    item_waterBottle: 'chai nước',
    item_sugarKg: 'kg đường',
    item_noodleBox: 'thùng mì',
    wpMulGroups: '{name} có {n} hộp, mỗi hộp có {per} {item}.',
    wpMulTimesRice: 'Kho A có {a} kg gạo. Kho B có gấp {b} lần số gạo của kho A.',
    wpMulTimesBooks:
      'Thư viện A có {a} quyển sách. Thư viện B có gấp {b} lần số sách của thư viện A.',
    wpMulTimesStudents:
      'Trường A có {a} học sinh. Trường B có gấp {b} lần số học sinh của trường A.',
    // Rice comes in batches ("đợt") and many books in lots ("lô"), not in sacks or crates.
    // The lots reach tens of thousands of books, more than a library holds, so a book
    // warehouse takes them in. A warehouse takes goods in ("nhập"); a school buys them.
    wpMulThenSubRice: 'Kho nhập {n} đợt gạo, mỗi đợt {per} kg. Kho xuất đi {c} kg gạo trong số đó.',
    wpMulThenSubBooks:
      'Kho sách nhập {n} lô sách, mỗi lô có {per} quyển. Kho xuất đi {c} quyển trong số đó.',
    wpMulThenSubSchool:
      'Trường mua {n} lô sách, mỗi lô có {per} quyển. Trường phát cho học sinh {c} quyển trong số đó.',
    wpDivShare: '{name} có {a} {item}. {name} chia đều cho {b} bạn.',
    wpDivBoxes: '{name} có {a} {item}. Mỗi hộp đựng được {b} {item}.',
    wpReduceTimes: 'Giảm {a} {unit} đi {b} lần thì được bao nhiêu {unit}?',
    wpMoneyChange:
      '{name} mua {n} {item}. Mỗi {item} giá {per} đồng. {name} đưa cho người bán {paid} đồng.',
    wpCompareLarge: 'Ba phép tính: {expr1}; {expr2}; {expr3}.',
  },
  en: {
    wpAddHave: '{name} has {a} {item}. {name} buys {b} more {item}.',
    wpSubGive: '{name} has {a} {item}. {name} gives {b} {item} to a friend.',
    wpSubGiveOut: '{name} has {a} {item}. {name} ships out {b} {item}.',
    wpSubGiveLend: '{name} has {a} {item}. {name} lends out {b} {item}.',
    wpSubGiveHandout:
      '{name} has {a} {item}. {name} gives {b} {item} to children in the highlands.',
    wpTwoStepAdd: '{name} has {a} {item}. {name} buys {b} more {item}, then buys {c} more {item}.',
    wpTwoStepLeft:
      '{name} has {a} {item}. {name} buys {b} more {item}, then gives {c} {item} to a friend.',
    wpTwoStepLeftOut:
      '{name} has {a} {item}. {name} buys {b} more {item}, then ships out {c} {item}.',
    wpTwoStepLeftLend:
      '{name} has {a} {item}. {name} buys {b} more {item}, then lends out {c} {item}.',
    wpTwoStepLeftHandout:
      '{name} has {a} {item}. {name} buys {b} more {item}, then gives {c} {item} to children in the highlands.',
    // What grows is harvested and what a factory ships is produced: none of
    // these owners buys its own goods.
    wpAddHaveHarvest: '{name} has {a} {item}. {name} harvests {b} more {item}.',
    wpTwoStepAddHarvest:
      '{name} has {a} {item}. {name} harvests {b} more {item}, then harvests {c} more {item}.',
    wpTwoStepLeftHarvest:
      '{name} has {a} {item}. {name} harvests {b} more {item}, then sells {c} {item}.',
    wpStartUnknownAddHarvest: '{name} harvested {b} more {item} and now has {c} {item}.',
    wpAddHaveProduce: '{name} has {a} {item}. {name} produces {b} more {item}.',
    wpTwoStepAddProduce:
      '{name} has {a} {item}. {name} produces {b} more {item}, then produces {c} more {item}.',
    wpTwoStepLeftProduce:
      '{name} has {a} {item}. {name} produces {b} more {item}, then ships out {c} {item}.',
    wpStartUnknownAddProduce: '{name} produced {b} more {item} and now has {c} {item}.',
    wpStartUnknownSubLend: '{name} lends out {b} {item} and now has {c} {item} left.',
    wpStartUnknownSubOut: '{name} ships out {b} {item} and now has {c} {item} left.',
    wpSubGiveUse: '{name} has {a} {item}. {name} uses {b} {item}.',
    wpTwoStepLeftUse: '{name} has {a} {item}. {name} buys {b} more {item}, then uses {c} {item}.',
    wpStartUnknownSubUse: '{name} used {b} {item} and now has {c} {item} left.',
    // Phase 8 (anti-repeat): sell contexts (home / market) + the new one-step frames.
    wpSubGiveSell: '{name} has {a} {item}. {name} sells {b} {item}.',
    wpTwoStepLeftSell: '{name} has {a} {item}. {name} buys {b} more {item}, then sells {c} {item}.',
    wpMissingAddend: '{name} has {a} {item}. {name} wants to have {c} {item} in all.',
    wpStartUnknownAdd: '{name} bought {b} more {item} and now has {c} {item}.',
    wpStartUnknownSub: '{name} gave {b} {item} to a friend and now has {c} {item} left.',
    wpStartUnknownSubHandout:
      '{name} gave {b} {item} to children in the highlands and now has {c} {item} left.',
    wpStartUnknownSubSell: '{name} sold {b} {item} and now has {c} {item} left.',
    wpCompare: '{name} has {a} {item}. {name2} has {b} {item}.',
    item_marble: 'marbles',
    item_candy: 'sweets',
    item_flower: 'flowers',
    item_book: 'books',
    item_notebook: 'notebooks',
    item_pen: 'pens',
    item_cake: 'cakes',
    item_apple: 'apples',
    item_fish: 'fish',
    item_orange: 'oranges',
    item_ball: 'balls',
    item_pencil: 'pencils',
    item_banana: 'bananas',
    item_mango: 'mangoes',
    item_chicken: 'chickens',
    item_eraser: 'erasers',
    item_crayon: 'crayons',
    item_minute: 'minutes',
    item_meter: 'm',
    item_ml: 'ml',
    item_gram: 'g',
    item_riceKg: 'kg of rice',
    item_story: 'storybooks',
    item_milkBox: 'boxes of milk',
    item_waterBottle: 'bottles of water',
    item_sugarKg: 'kg of sugar',
    item_noodleBox: 'boxes of noodles',
    wpMulGroups: '{name} has {n} boxes with {per} {item} in each box.',
    wpMulTimesRice:
      'Warehouse A has {a} kg of rice. Warehouse B has {b} times as much rice as warehouse A.',
    wpMulTimesBooks: 'Library A has {a} books. Library B has {b} times as many books as library A.',
    wpMulTimesStudents:
      'School A has {a} students. School B has {b} times as many students as school A.',
    wpMulThenSubRice:
      'The warehouse takes in {n} batches of rice, {per} kg each. The warehouse ships out {c} kg of that rice.',
    wpMulThenSubBooks:
      'The book warehouse takes in {n} lots of books, {per} books each. The warehouse ships out {c} of those books.',
    wpMulThenSubSchool:
      'The school buys {n} lots of books, {per} books in each lot. The school gives {c} of those books to its students.',
    wpDivShare: '{name} has {a} {item}. {name} shares them equally among {b} friends.',
    wpDivBoxes: '{name} has {a} {item}. Each box holds {b} {item}.',
    wpReduceTimes: 'Make {a} {unit} {b} times smaller. How many {unit} is that?',
    wpMoneyChange:
      '{name} buys {n} {item}. Each one costs {per} dong. {name} hands the seller {paid} dong.',
    wpCompareLarge: 'Three calculations: {expr1}; {expr2}; {expr3}.',
  },
};
