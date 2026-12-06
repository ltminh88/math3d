// Second-situation strings for the M1 reasoning forms (plan
// 261206-1000-question-bank-plus-50-percent, R311): a genuinely different story or
// way of asking for each of the 9 one-situation forms. Spread into the reasoning
// namespace (reasoning-strings.ts) so the same renderer reads them.
export const REASONING_EXTRA_VI = {
  // div-rem-floor: two more contexts (groups, rope).
  divRemFloorGroups: 'Có {total} {item}. Chia thành các nhóm, mỗi nhóm {per} {item}.',
  divRemFloorRope: 'Có một sợi dây dài {total} cm. Cắt thành các đoạn, mỗi đoạn dài {per} cm.',
  askGroups: 'Chia được mấy nhóm?',
  askPieces: 'Cắt được nhiều nhất mấy đoạn?',
  askLeftCm: 'Còn thừa mấy cm?',
  askLeftCheckCm: 'Còn thừa mấy cm? Nhớ nhé: số dư phải bé hơn {per}.',
  qrGroups: '{q} nhóm, còn thừa {r}',
  qrRope: '{q} đoạn, còn thừa {r} cm',
  // Patterns in a story (chairs, sweets, bags of oranges).
  patternAddStory:
    'Bạn An xếp ghế thành các hàng. Mỗi hàng sau nhiều hơn hàng trước {d} chiếc ghế. Số ghế mỗi hàng là: {terms}',
  patternSubStory:
    'Hộp có {start} viên kẹo. Mỗi ngày bạn An ăn {d} viên. Số kẹo còn lại sau mỗi ngày là: {terms}',
  patternSkipStoryUp: 'Mỗi túi có {d} quả cam. Số cam đếm được là: {terms}',
  patternSkipStoryDown:
    'Rổ có {start} quả cam. Mỗi ngày bạn An lấy ra {d} quả. Số cam còn lại là: {terms}',
  // expr-order: "a classmate worked this out — right or wrong?"
  exprCheck: 'Bạn {who} tính {text} được {claimed}.',
  askRightWrong: 'Đúng hay sai?',
  // expr-brackets: pick the expression that fits a short story.
  exprBracketsStoryMul: 'Mỗi hộp có {a} viên bi đỏ và {b} viên bi xanh. Có {c} hộp như thế.',
  exprBracketsStoryDiv: 'Bạn An có {a} cái kẹo, bạn Bình có {b} cái kẹo. Chia đều cho {c} bạn.',
  exprBracketsStorySub: 'Bạn có {a} cái kẹo. Bạn cho em {b} cái, cho bạn {c} cái.',
  exprBracketsStoryMulSub:
    'Mỗi hộp có {a} viên bi đỏ và {b} viên bi xanh. Có {c} hộp, đã dùng {d} viên.',
  // Logic statements in words (two children talking).
  stmtRemWords:
    'Có {total} {item}, xếp mỗi hộp {per} {item} thì được {q} hộp, còn thừa {r} {item}.',
  stmtTimesWords: 'Rổ to có {big} {item}, rổ nhỏ có {small} {item}. Rổ to gấp {n} lần rổ nhỏ.',
  stmtMoreWords:
    'Rổ to có {big} {item}, rổ nhỏ có {small} {item}. Rổ to nhiều hơn rổ nhỏ {d} {item}.',
  stmtEqWords: 'Bạn An tính {text} được {value}.',
  chooseAllWords: 'Hai bạn đang kể. Đọc kĩ bốn câu dưới đây.',
  // expr-choose-sign: fill in the sign to match a one-line story.
  chooseSignStoryAdd:
    '{who1} có {a} {item}. {who2} cho thêm {b} {item}. Bây giờ {who1} có {c} {item}.',
  chooseSignStorySub:
    '{who1} có {a} {item}. {who1} cho {who2} {b} {item}. Bây giờ {who1} còn {c} {item}.',
  chooseSignStoryMul: 'Mỗi hộp có {b} {item}. Có {a} hộp như thế. Tất cả có {c} {item}.',
  chooseSignStoryDiv: 'Có {a} {item}. Xếp mỗi hộp {b} {item} thì được {c} hộp.',
  // Two blanks: the story follows the evaluation order — the group computed first
  // is told first (x op y = r), then the rest (r op z = target). Only 12 keys exist:
  // a × or : second operation always computes first, so it is the group — a group of
  // + or − with a × or : rest (AddMul, AddDiv, SubMul, SubDiv) can never happen.
  chooseSignTwoStoryAddAdd:
    'Bạn {who} có {x} {item} rồi mua thêm {y} {item}, được {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}.',
  chooseSignTwoStoryAddSub:
    'Bạn {who} có {x} {item} rồi mua thêm {y} {item}, được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}.',
  chooseSignTwoStorySubAdd:
    'Bạn {who} có {x} {item} rồi cho đi {y} {item}, còn {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}.',
  chooseSignTwoStorySubSub:
    'Bạn {who} có {x} {item} rồi cho đi {y} {item}, còn {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}.',
  chooseSignTwoStoryMulAdd:
    'Mỗi hộp có {y} {item}. Bạn {who} có {x} hộp, được {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}.',
  chooseSignTwoStoryMulSub:
    'Mỗi hộp có {y} {item}. Bạn {who} có {x} hộp, được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}.',
  chooseSignTwoStoryMulMul:
    'Mỗi hộp có {y} {item}. Bạn {who} có {x} hộp, được {r} {item}. Bạn {who} gấp lên {z} lần số {item} đó. Tất cả có {target} {item}.',
  chooseSignTwoStoryMulDiv:
    'Mỗi hộp có {y} {item}. Bạn {who} có {x} hộp, được {r} {item}. Bạn {who} chia đều cho {z} bạn. Mỗi bạn được {target} {item}.',
  chooseSignTwoStoryDivAdd:
    'Bạn {who} có {x} {item}. Chia đều cho {y} bạn, mỗi bạn được {r} {item}. Bạn {who} mua thêm {z} {item}. Tất cả có {target} {item}.',
  chooseSignTwoStoryDivSub:
    'Bạn {who} có {x} {item}. Chia đều cho {y} bạn, mỗi bạn được {r} {item}. Bạn {who} cho đi {z} {item}. Còn lại {target} {item}.',
  chooseSignTwoStoryDivMul:
    'Bạn {who} có {x} {item}. Chia đều cho {y} bạn, mỗi bạn được {r} {item}. Bạn {who} gấp lên {z} lần số {item} đó. Tất cả có {target} {item}.',
  chooseSignTwoStoryDivDiv:
    'Bạn {who} có {x} {item}. Chia đều cho {y} bạn, mỗi bạn được {r} {item}. Bạn {who} chia đều cho {z} bạn. Mỗi bạn được {target} {item}.',
};

export const REASONING_EXTRA_EN: Record<keyof typeof REASONING_EXTRA_VI, string> = {
  divRemFloorGroups: 'There are {total} {item}, shared into groups of {per}.',
  divRemFloorRope: 'There is a rope {total} cm long. Cut it into pieces {per} cm long.',
  askGroups: 'How many groups?',
  askPieces: 'How many pieces at most?',
  askLeftCm: 'How many cm are left over?',
  askLeftCheckCm: 'How many cm are left over? Remember: the remainder must be less than {per}.',
  qrGroups: '{q} groups, {r} left over',
  qrRope: '{q} pieces, {r} cm left over',
  patternAddStory:
    'An arranges chairs in rows. Each row has {d} more chairs than the one before. The chairs in each row are: {terms}',
  patternSubStory:
    'The box has {start} sweets. Each day An eats {d} sweets. The sweets left after each day are: {terms}',
  patternSkipStoryUp: 'Each bag has {d} oranges. The oranges counted are: {terms}',
  patternSkipStoryDown:
    'The basket has {start} oranges. Each day An takes out {d} oranges. The oranges left are: {terms}',
  exprCheck: '{who} works out {text} and gets {claimed}.',
  askRightWrong: 'Right or wrong?',
  exprBracketsStoryMul:
    'Each box has {a} red marbles and {b} blue marbles. There are {c} such boxes.',
  exprBracketsStoryDiv:
    'An has {a} sweets and Bình has {b} sweets. Share them equally between {c} friends.',
  exprBracketsStorySub:
    'You have {a} sweets. You give {b} to your little brother or sister and {c} to your friend.',
  exprBracketsStoryMulSub:
    'Each box has {a} red marbles and {b} blue marbles. There are {c} boxes, and {d} marbles have been used.',
  stmtRemWords:
    'With {total} {item}, packing {per} to a box gives {q} boxes and {r} {item} left over.',
  stmtTimesWords:
    'The big basket has {big} {item} and the small one has {small} {item}. The big basket has {n} times as many as the small one.',
  stmtMoreWords:
    'The big basket has {big} {item} and the small one has {small} {item}. The big basket has {d} more {item} than the small one.',
  stmtEqWords: 'An works out {text} and gets {value}.',
  chooseAllWords: 'Two friends are telling stories. Read the four sentences carefully.',
  chooseSignStoryAdd:
    '{who1} has {a} {item}. {who2} gives {b} more {item}. Now {who1} has {c} {item}.',
  chooseSignStorySub:
    '{who1} has {a} {item}. {who1} gives {who2} {b} {item}. Now {who1} has {c} {item} left.',
  chooseSignStoryMul:
    'Each box has {b} {item}. There are {a} such boxes. There are {c} {item} in all.',
  chooseSignStoryDiv: 'There are {a} {item}. Packing {b} to a box gives {c} boxes.',
  chooseSignTwoStoryAddAdd:
    '{who} has {x} {item}, then buys {y} more {item}. Now {who} has {r} {item}. {who} buys {z} more {item}. In all {who} has {target} {item}.',
  chooseSignTwoStoryAddSub:
    '{who} has {x} {item}, then buys {y} more {item}. Now {who} has {r} {item}. {who} gives away {z} {item}. {who} has {target} {item} left.',
  chooseSignTwoStorySubAdd:
    '{who} has {x} {item}, then gives away {y} {item}. Now {who} has {r} {item} left. {who} buys {z} more {item}. In all {who} has {target} {item}.',
  chooseSignTwoStorySubSub:
    '{who} has {x} {item}, then gives away {y} {item}. Now {who} has {r} {item} left. {who} gives away {z} {item}. {who} has {target} {item} left.',
  chooseSignTwoStoryMulAdd:
    'Each box has {y} {item}. {who} has {x} boxes, with {r} {item} in all. {who} buys {z} more {item}. In all {who} has {target} {item}.',
  chooseSignTwoStoryMulSub:
    'Each box has {y} {item}. {who} has {x} boxes, with {r} {item} in all. {who} gives away {z} {item}. {who} has {target} {item} left.',
  chooseSignTwoStoryMulMul:
    'Each box has {y} {item}. {who} has {x} boxes, with {r} {item} in all. {who} takes {z} times as many {item}. In all {who} has {target} {item}.',
  chooseSignTwoStoryMulDiv:
    'Each box has {y} {item}. {who} has {x} boxes, with {r} {item} in all. {who} shares them equally between {z} friends. Each friend gets {target} {item}.',
  chooseSignTwoStoryDivAdd:
    '{who} has {x} {item}. {who} shares them equally between {y} friends, and each friend gets {r} {item}. {who} buys {z} more {item}. In all {who} has {target} {item}.',
  chooseSignTwoStoryDivSub:
    '{who} has {x} {item}. {who} shares them equally between {y} friends, and each friend gets {r} {item}. {who} gives away {z} {item}. {who} has {target} {item} left.',
  chooseSignTwoStoryDivMul:
    '{who} has {x} {item}. {who} shares them equally between {y} friends, and each friend gets {r} {item}. {who} takes {z} times as many {item}. In all {who} has {target} {item}.',
  chooseSignTwoStoryDivDiv:
    '{who} has {x} {item}. {who} shares them equally between {y} friends, and each friend gets {r} {item}. {who} shares them equally between {z} friends. Each friend gets {target} {item}.',
};
