// Second-situation strings for the M1 + M2 reasoning forms (plan
// 261206-1000-question-bank-plus-50-percent, R311): a genuinely different story or
// way of asking for each one-situation form. Spread into the reasoning
// namespace (reasoning-strings.ts) so the same renderer reads them.
// (M2 rebase: the M2 branch created this same file with its own two keys;
// resolved as the union of both key sets, no overlapping keys.)
export const REASONING_EXTRA_VI = {
  // div-rem-floor: two more contexts (groups, rope).
  divRemFloorGroups: 'Có {total} {item}. Chia thành các nhóm, mỗi nhóm {per} {item}.',
  divRemFloorRope: 'Có một sợi dây dài {total} m. Cắt thành các đoạn, mỗi đoạn dài {per} m.',
  askGroups: 'Chia được mấy nhóm?',
  askPieces: 'Cắt được nhiều nhất mấy đoạn?',
  askLeftMetres: 'Còn thừa mấy mét?',
  askLeftCheckMetres: 'Còn thừa mấy mét? Nhớ nhé: số dư phải bé hơn {per}.',
  qrGroups: '{q} nhóm, còn thừa {r}',
  qrRope: '{q} đoạn, còn thừa {r} m',
  // Patterns in a story (chairs, sweets, bags of oranges).
  patternAddStory:
    'Bạn An xếp ghế thành các hàng. Mỗi hàng sau nhiều hơn hàng trước {d} chiếc ghế. Số ghế mỗi hàng là: {terms}',
  patternSubStory:
    'Hộp có {start} viên kẹo. Bạn An ăn {d} viên mỗi ngày. Số kẹo lúc đầu và sau mỗi ngày là: {terms}',
  patternSkipStoryUp:
    'Bạn An đếm tiếp số cam theo từng túi, mỗi túi có {d} quả cam. Số cam đếm được là: {terms}',
  patternSkipStoryDown:
    'Rổ có {start} quả cam. Mỗi ngày bạn An lấy ra {d} quả. Số cam lúc đầu và sau mỗi ngày là: {terms}',
  // More than 40 oranges do not fit a basket.
  patternSkipStoryDownCrate:
    'Thùng có {start} quả cam. Mỗi ngày bạn An lấy ra {d} quả. Số cam lúc đầu và sau mỗi ngày là: {terms}',
  // expr-order: "a classmate worked this out — right or wrong?"
  exprCheck: 'Bạn {who} tính {text} được {claimed}.',
  askRightWrong: 'Đúng hay sai?',
  exprFilterStory: 'Bốn biểu thức: {expr1}; {expr2}; {expr3}; {expr4}.',
  exprFilterGreater: 'Những biểu thức nào có giá trị lớn hơn {x}?',
  exprFilterSmaller: 'Những biểu thức nào có giá trị bé hơn {x}?',
  exprFilterExpr: '{expr}',
  // expr-brackets: pick the expression that fits a short story.
  exprBracketsStoryMul:
    'Mỗi hộp có {a} viên bi đỏ và {b} viên bi xanh. Có {c} hộp như thế. Tất cả có bao nhiêu viên bi?',
  exprBracketsStoryDiv:
    'Bạn An có {a} cái kẹo, bạn Bình có {b} cái kẹo. Hai bạn gộp lại rồi chia đều cho {c} bạn. Mỗi bạn được bao nhiêu cái kẹo?',
  exprBracketsStorySub:
    'Bạn {who} có {a} cái kẹo. Bạn {who} cho em {b} cái, cho Bình {c} cái. Bạn {who} còn lại bao nhiêu cái kẹo?',
  exprBracketsStoryMulSub:
    'Bạn {who} có {c} hộp, mỗi hộp có {a} viên bi đỏ và {b} viên bi xanh. Bạn {who} đã cho Bình {d} viên. Bạn {who} còn lại bao nhiêu viên bi?',
  // Logic statements in words (two children talking).
  stmtRemWords:
    'Có {total} {item}, xếp mỗi hộp {per} {item} thì được {q} hộp, còn thừa {r} {item}.',
  stmtTimesWords: 'Rổ to có {big} {item}, rổ nhỏ có {small} {item}. Rổ to gấp {n} lần rổ nhỏ.',
  stmtMoreWords:
    'Rổ to có {big} {item}, rổ nhỏ có {small} {item}. Rổ to nhiều hơn rổ nhỏ {d} {item}.',
  stmtEqWords: 'Bạn An tính {text} được {value}.',
  chooseAllWords: 'Đọc kĩ bốn câu dưới đây.',
  // expr-choose-sign: fill in the sign to match a one-line story.
  chooseSignStoryAdd:
    '{who1} có {a} {item}. {who2} cho thêm {b} {item}. Bây giờ {who1} có {c} {item}. Phép tính: {text}.',
  chooseSignStorySub:
    '{who1} có {a} {item}. {who1} cho {who2} {b} {item}. Bây giờ {who1} còn {c} {item}. Phép tính: {text}.',
  chooseSignStoryMul:
    'Mỗi hộp có {b} {item}. Có {a} hộp như thế. Tất cả có {c} {item}. Phép tính: {text}.',
  chooseSignStoryDiv: 'Có {a} {item}. Xếp mỗi hộp {b} {item} thì được {c} hộp. Phép tính: {text}.',
  // Two blanks: keys are named by blank order (left to right as written), so
  // the story always tells the first blank's event first. The group (×/:, which
  // computes first) is told first only when it is also the first blank; when the
  // second operation computes first (AddMul, AddDiv, SubMul, SubDiv), the story
  // states the first blank's amount {r} first and explains {r} right after it.
  // (x, y, r) is always the group, z the other operand, target the answer.
  chooseSignTwoStoryAddAdd:
    'Bạn {who} có {x} {item} rồi mua thêm {y} {item}, được {r} {item}. Sau đó bạn {who} lại mua thêm {z} {item} nữa. Tất cả có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryAddSub:
    'Bạn {who} có {x} {item} rồi mua thêm {y} {item}, được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}. Phép tính: {text}.',
  chooseSignTwoStorySubAdd:
    'Bạn {who} có {x} {item} rồi cho đi {y} {item}, còn {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStorySubSub:
    'Bạn {who} có {x} {item} rồi cho đi {y} {item}, còn {r} {item}. Sau đó bạn {who} lại cho đi {z} {item} nữa. Còn lại {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryMulAdd:
    'Bạn {who} có {x} hộp, mỗi hộp {y} {item}, được {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryMulSub:
    'Bạn {who} có {x} hộp, mỗi hộp {y} {item}, được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryMulMul:
    'Bạn {who} có {x} hộp, mỗi hộp {y} {item}, được {r} {item}. Cả nhóm có {z} bạn, kể cả bạn {who}, mỗi bạn có {r} {item}. Tất cả có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryMulDiv:
    'Bạn {who} có {x} hộp, mỗi hộp {y} {item}, được {r} {item}. Bạn {who} chia đều {r} {item} cho {z} bạn. Mỗi bạn được {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryDivAdd:
    'Chia đều {x} {item} cho {y} bạn, bạn {who} được {r} {item}. Bạn {who} mua thêm {z} {item}. Bây giờ bạn {who} có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryDivSub:
    'Chia đều {x} {item} cho {y} bạn, bạn {who} được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryDivMul:
    'Chia đều {x} {item} vào {y} hộp, mỗi hộp {r} {item}. Bạn {who} mua {z} hộp giống như thế. Bạn {who} có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryDivDiv:
    'Chia đều {x} {item} cho {y} bạn, bạn {who} được {r} {item}. Bạn {who} chia đều {r} {item} cho {z} bạn. Mỗi bạn được {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryAddMul:
    'Bạn {who} có {z} {item}. Bạn {who} mua thêm {x} hộp, mỗi hộp {y} {item}, được {r} {item}. Tất cả có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStorySubMul:
    'Bạn {who} có {z} {item}. Bạn {who} xếp {r} {item} vào {x} hộp, mỗi hộp {y} {item}, rồi cho đi cả {x} hộp. Còn lại {target} {item}. Phép tính: {text}.',
  chooseSignTwoStoryAddDiv:
    'Bạn {who} có {z} {item}. Cô giáo chia đều {x} {item} cho {y} bạn, bạn {who} được {r} {item}. Bây giờ bạn {who} có {target} {item}. Phép tính: {text}.',
  chooseSignTwoStorySubDiv:
    'Bạn {who} có {z} {item}. Bạn {who} xếp {x} {item} vào {y} hộp, mỗi hộp {r} {item}. Bạn {who} cho em một hộp. Còn lại {target} {item}. Phép tính: {text}.',
  // M2 unknown word problems, tier 3 only.
  // unknown-add-sub-wp T3: bags instead of boxes (same numbers, same steps).
  unknownWpSubBags:
    '{who1} có một số {item}. {who1} cho {who2} {a} {item}. Bây giờ {who1} còn {b} túi, mỗi túi có {c} {item}.',
  // unknown-mul-div-wp T3: the teacher packs the two children's items into
  // equal boxes (same numbers, same steps as unknownWpMulSum).
  unknownWpMulTeacher:
    'Cô giáo gom {a} {item} của {who1} và {b} {item} của {who2}, rồi xếp đều vào các hộp, mỗi hộp {n} {item}.',
};

export const REASONING_EXTRA_EN: Record<keyof typeof REASONING_EXTRA_VI, string> = {
  divRemFloorGroups: 'There are {total} {item}, divided into groups of {per}.',
  divRemFloorRope: 'There is a rope {total} m long. Cut it into pieces {per} m long.',
  askGroups: 'How many groups?',
  askPieces: 'How many whole pieces can be cut?',
  askLeftMetres: 'How many metres are left over?',
  askLeftCheckMetres:
    'How many metres are left over? Remember: the remainder must be less than {per}.',
  qrGroups: '{q} groups, {r} left over',
  qrRope: '{q} pieces, {r} m left over',
  patternAddStory:
    'An arranges chairs in rows. Each row has {d} more chairs than the one before. The chairs in each row are: {terms}',
  patternSubStory:
    'The box has {start} sweets. An eats {d} sweets every day. The sweets at the start and after each day are: {terms}',
  patternSkipStoryUp:
    'An keeps counting the oranges bag by bag, with {d} in each bag. The oranges counted are: {terms}',
  patternSkipStoryDown:
    'The basket has {start} oranges. Each day An takes out {d} oranges. The oranges at the start and after each day are: {terms}',
  patternSkipStoryDownCrate:
    'The crate has {start} oranges. Each day An takes out {d} oranges. The oranges at the start and after each day are: {terms}',
  exprCheck: '{who} works out {text} and gets {claimed}.',
  askRightWrong: 'Right or wrong?',
  exprFilterStory: 'Four expressions: {expr1}; {expr2}; {expr3}; {expr4}.',
  exprFilterGreater: 'Which expressions have a value greater than {x}?',
  exprFilterSmaller: 'Which expressions have a value less than {x}?',
  exprFilterExpr: '{expr}',
  exprBracketsStoryMul:
    'Each box has {a} red marbles and {b} blue marbles. There are {c} such boxes. How many marbles are there in all?',
  exprBracketsStoryDiv:
    'An has {a} sweets and Bình has {b} sweets. They put them together and share them equally between {c} friends. How many sweets does each friend get?',
  exprBracketsStorySub:
    '{who} has {a} sweets. {who} gives {b} to a little brother or sister and {c} to Bình. How many sweets does {who} have left?',
  exprBracketsStoryMulSub:
    '{who} has {c} boxes, each with {a} red marbles and {b} blue marbles. {who} has given Bình {d} marbles. How many marbles does {who} have left?',
  stmtRemWords:
    'With {total} {item}, packing {per} to a box gives {q} boxes and {r} {item} left over.',
  stmtTimesWords:
    'The big basket has {big} {item} and the small one has {small} {item}. The big basket has {n} times as many as the small one.',
  stmtMoreWords:
    'The big basket has {big} {item} and the small one has {small} {item}. The big basket has {d} more {item} than the small one.',
  stmtEqWords: 'An works out {text} and gets {value}.',
  chooseAllWords: 'Read the four sentences carefully.',
  chooseSignStoryAdd:
    '{who1} has {a} {item}. {who2} gives {who1} {b} more {item}. Now {who1} has {c} {item}. The calculation is: {text}.',
  chooseSignStorySub:
    '{who1} has {a} {item}. {who1} gives {who2} {b} {item}. Now {who1} has {c} {item} left. The calculation is: {text}.',
  chooseSignStoryMul:
    'Each box has {b} {item}. There are {a} such boxes. There are {c} {item} in all. The calculation is: {text}.',
  chooseSignStoryDiv:
    'There are {a} {item}. Packing {b} to a box gives {c} boxes. The calculation is: {text}.',
  chooseSignTwoStoryAddAdd:
    '{who} has {x} {item}, then buys {y} more {item}. Now {who} has {r} {item}. Later, {who} buys another {z} {item}. In all {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryAddSub:
    '{who} has {x} {item}, then buys {y} more {item}. Now {who} has {r} {item}. {who} gives away {z} {item}. {who} has {target} {item} left. The calculation is: {text}.',
  chooseSignTwoStorySubAdd:
    '{who} has {x} {item}, then gives away {y} {item}. Now {who} has {r} {item} left. {who} buys {z} more {item}. In all {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStorySubSub:
    '{who} has {x} {item}, then gives away {y} {item}. Now {who} has {r} {item} left. Later, {who} gives away another {z} {item}. {who} has {target} {item} left. The calculation is: {text}.',
  chooseSignTwoStoryMulAdd:
    '{who} has {x} boxes, with {y} {item} in each box, and {r} {item} in all. {who} buys {z} more {item}. In all {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryMulSub:
    '{who} has {x} boxes, with {y} {item} in each box, and {r} {item} in all. {who} gives away {z} {item}. {who} has {target} {item} left. The calculation is: {text}.',
  chooseSignTwoStoryMulMul:
    '{who} has {x} boxes, with {y} {item} in each box, and {r} {item} in all. The whole group has {z} friends, including {who}, and each friend has {r} {item}. In all there are {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryMulDiv:
    '{who} has {x} boxes, with {y} {item} in each box, and {r} {item} in all. {who} shares {r} {item} equally between {z} friends. Each friend gets {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryDivAdd:
    'Share {x} {item} equally between {y} friends, and {who} gets {r} {item}. {who} buys {z} more {item}. Now {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryDivSub:
    'Share {x} {item} equally between {y} friends, and {who} gets {r} {item}. {who} gives away {z} {item}. {who} has {target} {item} left. The calculation is: {text}.',
  chooseSignTwoStoryDivMul:
    'Share {x} {item} equally into {y} boxes, {r} {item} in each box. {who} buys {z} boxes just like that. {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryDivDiv:
    'Share {x} {item} equally between {y} friends, and {who} gets {r} {item}. {who} shares {r} {item} equally between {z} friends. Each friend gets {target} {item}. The calculation is: {text}.',
  chooseSignTwoStoryAddMul:
    '{who} has {z} {item}. {who} buys {x} boxes, with {y} {item} in each box, and {r} {item} in all. In all {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStorySubMul:
    '{who} has {z} {item}. {who} packs {r} {item} into {x} boxes, with {y} {item} in each box, then gives away all {x} boxes. {who} has {target} {item} left. The calculation is: {text}.',
  chooseSignTwoStoryAddDiv:
    '{who} has {z} {item}. The teacher shares {x} {item} equally between {y} friends, and {who} gets {r} {item}. Now {who} has {target} {item}. The calculation is: {text}.',
  chooseSignTwoStorySubDiv:
    '{who} has {z} {item}. {who} packs {x} {item} into {y} boxes, with {r} {item} in each box. {who} gives one box to a little brother or sister. {who} has {target} {item} left. The calculation is: {text}.',
  unknownWpSubBags:
    '{who1} has some {item}. {who1} gives {who2} {a} {item}. Now {who1} has {b} bags left, with {c} {item} in each.',
  unknownWpMulTeacher:
    'The teacher gathers {a} {item} from {who1} and {b} {item} from {who2}, then packs them into equal boxes with {n} {item} in each box.',
};
