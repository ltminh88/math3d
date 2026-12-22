// Word-problem context strings (phase 02, vi source, en mirror). Plain objects,
// spread into the single defineStrings('reasoning', …) table in reasoning-strings.ts
// (a second defineStrings call for the same namespace would overwrite it). The frames
// are the new story contexts from word-problem-contexts.ts, plus the two extra trip
// frames for div-rem-ceil and the nouns the new contexts use.
export const WORD_PROBLEM_CONTEXT_VI = {
  // Three more frames for the same a·n + a (chairs, making, picking).
  wpTimesThenAddChairs: '{who1} kê được {a} {item}. {who2} kê được nhiều gấp {n} lần {who1}.',
  wpTimesThenAddCakes: '{who1} làm được {a} {item}. {who2} làm được nhiều gấp {n} lần {who1}.',
  wpTimesThenAddHarvest: '{who1} hái được {a} {item}. {who2} hái được nhiều gấp {n} lần {who1}.',
  // Three more frames for the same a + a:n (picking, making, packing).
  wpDivideThenAddHarvest:
    '{who1} hái được {a} {item}. Số {item} của {who2} bằng số {item} của {who1} giảm đi {n} lần.',
  wpDivideThenAddMake:
    '{who1} làm được {a} {item}. Số bánh của {who2} bằng số bánh của {who1} giảm đi {n} lần.',
  wpDivideThenAddPack:
    '{who1} xếp được {a} {item} vào hộp. Số {item} {who2} xếp được bằng số {item} của {who1} giảm đi {n} lần.',
  // R8: the same a·n − a (chairs, making, picking).
  wpTimesThenSub:
    '{who1} có {a} {item}. {who2} có nhiều gấp {n} lần {who1}. {who2} đã dùng {a} {item}.',
  wpTimesThenSubChairs:
    '{who1} kê được {a} {item}. {who2} kê được nhiều gấp {n} lần {who1}. {who2} cất đi {a} {item}.',
  wpTimesThenSubCakes:
    '{who1} làm được {a} {item}. {who2} làm được nhiều gấp {n} lần {who1}. {who2} mang {a} {item} góp vào buổi liên hoan của lớp.',
  wpTimesThenSubHarvest:
    '{who1} hái được {a} {item}. {who2} hái được nhiều gấp {n} lần {who1}. {who2} cho {who1} {a} {item}.',
  // R8: the same a − a:n (picking, making, packing).
  wpDivideThenSub:
    '{who1} có {a} {item}. Lấy số {item} của {who1} giảm đi {n} lần thì được số {item} của {who2}. Số {item} {who1} đã dùng bằng số {item} của {who2}.',
  wpDivideThenSubHarvest:
    '{who1} hái được {a} {item}. Số {item} của {who2} bằng số {item} của {who1} giảm đi {n} lần. Số {item} {who1} đem biếu bà bằng số {item} của {who2}.',
  wpDivideThenSubMake:
    '{who1} làm được {a} {item}. Số bánh của {who2} bằng số bánh của {who1} giảm đi {n} lần. Số bánh {who1} góp vào buổi liên hoan của lớp bằng số bánh của {who2}.',
  wpDivideThenSubPack:
    '{who1} xếp được {a} {item} vào hộp. Số {item} {who2} xếp được bằng số {item} của {who1} giảm đi {n} lần. Số {item} {who1} đem tặng bạn bằng số {item} {who2} xếp được.',
  // Two friends, not a family: the question names the child left with the things.
  askLeftOverWho: 'Hỏi {who} còn lại bao nhiêu {item}?',
  askLeftOverChairs: 'Hỏi {who} còn bao nhiêu {item} chưa cất?',
  askOtherChairs: 'Trước hết, {who} kê được bao nhiêu {item}?',
  askOtherPacked: 'Trước hết, {who} xếp được bao nhiêu {item}?',
  askBothChairs: 'Hỏi cả hai bạn kê được tất cả bao nhiêu {item}?',
  askBothPacked: 'Hỏi cả hai bạn xếp được tất cả bao nhiêu {item}?',
  // Two more frames each way (picking, making).
  wpMoreThenTotalHarvest:
    '{who1} hái được {a} {item}. {who2} hái được nhiều hơn {who1} {d} {item}.',
  wpLessThenTotalHarvest: '{who1} hái được {a} {item}. {who2} hái được ít hơn {who1} {d} {item}.',
  wpMoreThenTotalMake: '{who1} làm được {a} {item}. {who2} làm được nhiều hơn {who1} {d} {item}.',
  wpLessThenTotalMake: '{who1} làm được {a} {item}. {who2} làm được ít hơn {who1} {d} {item}.',
  // Three more frames for the same total : boxes × m (packing, shop, store room).
  wpUnitThenTimesPack: 'Bạn {who} xếp {total} {item} đều vào {boxes} hộp như nhau.',
  wpUnitThenTimesShop: 'Cửa hàng có {boxes} hộp như nhau, đựng tất cả {total} {item}.',
  wpUnitThenTimesStore: 'Trong kho có {boxes} hộp như nhau, đựng tất cả {total} {item}.',
  // 30 or more big fruit to a box: the shop and the storeroom keep them in crates.
  wpUnitThenTimesShopCrates: 'Cửa hàng có {boxes} thùng như nhau, đựng tất cả {total} {item}.',
  wpUnitThenTimesStoreCrates: 'Trong kho có {boxes} thùng như nhau, đựng tất cả {total} {item}.',
  askUnitCrate: 'Trước hết, mỗi thùng có mấy {item}?',
  askTotalCrate: 'Vậy {m} thùng như thế có bao nhiêu {item}?',
  askTotalCrateGoal: 'Hỏi {m} thùng như thế có bao nhiêu {item}?',
  // The same compare in three more settings (crates, classes, gardens);
  // both compare skills share these frames and their ask prompts.
  wpCompareCrates: 'Thùng to có {big} {item}. Thùng nhỏ có {small} {item}.',
  wpCompareClasses: 'Lớp 3A có {big} {item}. Lớp 3B có {small} {item}.',
  wpCompareGardens: 'Vườn A có {big} {item}. Vườn B có {small} {item}.',
  wpCompareStalls: 'Sạp A có {big} {item}. Sạp B có {small} {item}.',
  wpCompareGiftBoxes: 'Hộp quà to có {big} {item}. Hộp quà nhỏ có {small} {item}.',
  wpCompareDesks: 'Bàn A có {big} {item}. Bàn B có {small} {item}.',
  wpCompareBaskets: 'Giỏ A có {big} {item}. Giỏ B có {small} {item}.',
  wpCompareShops: 'Cửa hàng A có {big} {item}. Cửa hàng B có {small} {item}.',
  askTimesCrate: 'Số {item} ở thùng to gấp mấy lần thùng nhỏ?',
  askMoreCrate: 'Thùng to có nhiều hơn thùng nhỏ bao nhiêu {item}?',
  askTimesClass: 'Số {item} của lớp 3A gấp mấy lần lớp 3B?',
  askMoreClass: 'Lớp 3A có nhiều hơn lớp 3B bao nhiêu {item}?',
  askTimesGarden: 'Số {item} ở vườn A gấp mấy lần vườn B?',
  askMoreGarden: 'Vườn A có nhiều hơn vườn B bao nhiêu {item}?',
  askTimesStall: 'Số {item} ở sạp A gấp mấy lần sạp B?',
  askMoreStall: 'Sạp A có nhiều hơn sạp B bao nhiêu {item}?',
  askTimesGiftBox: 'Số {item} ở hộp quà to gấp mấy lần hộp quà nhỏ?',
  askMoreGiftBox: 'Hộp quà to có nhiều hơn hộp quà nhỏ bao nhiêu {item}?',
  askTimesDesk: 'Số {item} ở bàn A gấp mấy lần bàn B?',
  askMoreDesk: 'Bàn A có nhiều hơn bàn B bao nhiêu {item}?',
  askTimesBasket: 'Số {item} ở giỏ A gấp mấy lần giỏ B?',
  askMoreBasket: 'Giỏ A có nhiều hơn giỏ B bao nhiêu {item}?',
  askTimesShop: 'Số {item} ở cửa hàng A gấp mấy lần cửa hàng B?',
  askMoreShop: 'Cửa hàng A có nhiều hơn cửa hàng B bao nhiêu {item}?',
  // Two more trips for the same ceil (camping, cinema).
  divRemCeilCamp: 'Có {total} bạn đi cắm trại. Mỗi xe chở được {per} bạn.',
  divRemCeilCinema: 'Có {total} bạn đi xem phim. Mỗi xe chở được {per} bạn.',
  // Nouns for the new word-problem contexts (KNTT settings).
  item_pencil: 'cây bút chì',
  item_chair: 'cái ghế',
  item_cake: 'cái bánh',
  item_stone: 'hòn đá',
  item_orange: 'quả cam',
  item_notebook: 'quyển vở',
  item_ball: 'quả bóng',
  item_banana: 'quả chuối',
  item_mango: 'quả xoài',
  item_chicken: 'con gà',
  item_eraser: 'cục tẩy',
  item_crayon: 'cây bút sáp',
  item_colouredPaper: 'tờ giấy màu',
};

export const WORD_PROBLEM_CONTEXT_EN: Record<keyof typeof WORD_PROBLEM_CONTEXT_VI, string> = {
  wpTimesThenAddChairs:
    '{who1} sets out {a} {item}. {who2} sets out {n} times as many {item} as {who1}.',
  wpTimesThenAddCakes: '{who1} makes {a} {item}. {who2} makes {n} times as many {item} as {who1}.',
  wpTimesThenAddHarvest:
    '{who1} picks {a} {item}. {who2} picks {n} times as many {item} as {who1}.',
  wpDivideThenAddHarvest:
    '{who1} picks {a} {item}. {who2} has {who1}’s number of {item} divided by {n}.',
  wpDivideThenAddMake:
    '{who1} makes {a} {item}. {who2} has {who1}’s number of {item} divided by {n}.',
  wpDivideThenAddPack:
    '{who1} packs {a} {item} into a box. {who2} packs {who1}’s number of {item} divided by {n}.',
  wpTimesThenSub:
    '{who1} has {a} {item}. {who2} has {n} times as many {item} as {who1}. {who2} uses {a} {item}.',
  wpTimesThenSubChairs:
    '{who1} sets out {a} {item}. {who2} sets out {n} times as many {item} as {who1}. {who2} puts {a} {item} away.',
  wpTimesThenSubCakes:
    '{who1} makes {a} {item}. {who2} makes {n} times as many {item} as {who1}. {who2} brings {a} {item} to the class party.',
  wpTimesThenSubHarvest:
    '{who1} picks {a} {item}. {who2} picks {n} times as many {item} as {who1}. {who2} gives {who1} {a} {item}.',
  wpDivideThenSub:
    '{who1} has {a} {item}. {who2} has {who1}’s number of {item} divided by {n}. {who1} uses as many {item} as {who2} has.',
  wpDivideThenSubHarvest:
    '{who1} picks {a} {item}. {who2} has {who1}’s number of {item} divided by {n}. {who1} gives Grandma as many {item} as {who2} has.',
  wpDivideThenSubMake:
    '{who1} makes {a} {item}. {who2} has {who1}’s number of {item} divided by {n}. {who1} brings as many {item} as {who2} has to the class party.',
  wpDivideThenSubPack:
    '{who1} packs {a} {item} into a box. {who2} packs {who1}’s number of {item} divided by {n}. {who1} gives away as many {item} as {who2} packed.',
  askLeftOverWho: 'How many {item} does {who} have left?',
  askLeftOverChairs: 'How many {item} has {who} not put away yet?',
  askOtherChairs: 'First, how many {item} does {who} set out?',
  askOtherPacked: 'First, how many {item} does {who} pack?',
  askBothChairs: 'How many {item} do they set out altogether?',
  askBothPacked: 'How many {item} do they pack altogether?',
  wpMoreThenTotalHarvest: '{who1} picks {a} {item}. {who2} picks {d} more {item} than {who1}.',
  wpLessThenTotalHarvest: '{who1} picks {a} {item}. {who2} picks {d} fewer {item} than {who1}.',
  wpMoreThenTotalMake: '{who1} makes {a} {item}. {who2} makes {d} more {item} than {who1}.',
  wpLessThenTotalMake: '{who1} makes {a} {item}. {who2} makes {d} fewer {item} than {who1}.',
  wpUnitThenTimesPack: '{who} packs {total} {item} equally into {boxes} equal boxes.',
  wpUnitThenTimesShop: 'A shop has {boxes} equal boxes holding {total} {item} in all.',
  wpUnitThenTimesStore:
    'In the store room there are {boxes} equal boxes holding {total} {item} in all.',
  wpUnitThenTimesShopCrates: 'A shop has {boxes} equal crates holding {total} {item} in all.',
  wpUnitThenTimesStoreCrates:
    'In the store room there are {boxes} equal crates holding {total} {item} in all.',
  askUnitCrate: 'First, how many {item} are in one crate?',
  askTotalCrate: 'So how many {item} are in {m} such crates?',
  askTotalCrateGoal: 'How many {item} are in {m} such crates?',
  wpCompareCrates: 'The big crate has {big} {item}, the small one has {small} {item}.',
  wpCompareClasses: 'Class 3A has {big} {item}, class 3B has {small} {item}.',
  wpCompareGardens: 'Garden A has {big} {item}, garden B has {small} {item}.',
  wpCompareStalls: 'Stall A has {big} {item}, stall B has {small} {item}.',
  wpCompareGiftBoxes: 'The big gift box has {big} {item}, the small one has {small} {item}.',
  wpCompareDesks: 'Desk A has {big} {item}, desk B has {small} {item}.',
  wpCompareBaskets: 'Basket A has {big} {item}, basket B has {small} {item}.',
  wpCompareShops: 'Shop A has {big} {item}, shop B has {small} {item}.',
  askTimesCrate: 'How many times as many {item} does the big crate have as the small one?',
  askMoreCrate: 'How many more {item} does the big crate have than the small one?',
  askTimesClass: 'How many times as many {item} does class 3A have as class 3B?',
  askMoreClass: 'How many more {item} does class 3A have than class 3B?',
  askTimesGarden: 'How many times as many {item} does garden A have as garden B?',
  askMoreGarden: 'How many more {item} does garden A have than garden B?',
  askTimesStall: 'How many times as many {item} does stall A have as stall B?',
  askMoreStall: 'How many more {item} does stall A have than stall B?',
  askTimesGiftBox: 'How many times as many {item} does the big gift box have as the small one?',
  askMoreGiftBox: 'How many more {item} does the big gift box have than the small one?',
  askTimesDesk: 'How many times as many {item} does desk A have as desk B?',
  askMoreDesk: 'How many more {item} does desk A have than desk B?',
  askTimesBasket: 'How many times as many {item} does basket A have as basket B?',
  askMoreBasket: 'How many more {item} does basket A have than basket B?',
  askTimesShop: 'How many times as many {item} does shop A have as shop B?',
  askMoreShop: 'How many more {item} does shop A have than shop B?',
  divRemCeilCamp: '{total} children go camping. Each car takes {per} children.',
  divRemCeilCinema: '{total} children go to the cinema. Each car takes {per} children.',
  item_pencil: 'pencils',
  item_chair: 'chairs',
  item_cake: 'cakes',
  item_stone: 'stones',
  item_orange: 'oranges',
  item_notebook: 'notebooks',
  item_ball: 'balls',
  item_banana: 'bananas',
  item_mango: 'mangoes',
  item_chicken: 'chickens',
  item_eraser: 'erasers',
  item_crayon: 'crayons',
  item_colouredPaper: 'sheets of coloured paper',
};
