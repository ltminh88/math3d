// Texts of reasoning items for 7-9 year olds (vi source, en mirror). Generators only name keys.
// Word-problem context strings live in word-problem-context-strings.ts and are spread in.
import { defineStrings, getLanguage } from '../i18n/i18n';
import { reasoningFormatStrings } from './reasoning-format-strings';
import { REASONING_EXTRA_EN, REASONING_EXTRA_VI } from './reasoning-strings-extra';
import type { PromptRef } from './reasoning-types';
import { STORY_QUESTION_EN, STORY_QUESTION_VI } from './unknown-story-question-strings';
import { WORD_PROBLEM_CONTEXT_EN, WORD_PROBLEM_CONTEXT_VI } from './word-problem-context-strings';

const vi = {
  wpTimesThenAdd: '{who1} có {a} {item}. {who2} có nhiều gấp {n} lần {who1}.',
  wpDivideThenAdd:
    '{who1} có {a} {item}. Lấy số {item} của {who1} giảm đi {n} lần thì được số {item} của {who2}.',
  wpMoreThenTotal: '{who1} có {a} {item}. {who2} có nhiều hơn {who1} {d} {item}.',
  wpLessThenTotal: '{who1} có {a} {item}. {who2} có ít hơn {who1} {d} {item}.',
  wpUnitThenTimes: 'Có {boxes} hộp như nhau, đựng tất cả {total} {item}.',
  wpTimesCompare: 'Rổ to có {big} {item}. Rổ nhỏ có {small} {item}.',
  wpDifferenceCompare: 'Rổ to có {big} {item}. Rổ nhỏ có {small} {item}.',
  divRemFloor: 'Có {total} {item}. Mình xếp vào các hộp, mỗi hộp {per} {item}.',
  divRemCeil: 'Có {total} bạn đi tham quan. Mỗi xe chở được {per} bạn.',
  unknownEq: 'Dấu ? là số nào? {text}',
  // Phase 02: a second wording for the same unknown.
  unknownEqFind: 'Tìm số còn thiếu: {text}',
  // R8: the same unknowns as word problems (B3, B13) — who has what, no bare equation.
  unknownWpAddFirst:
    '{who1} có một số {item}. {who2} cho {who1} thêm {a} {item}. Bây giờ {who1} có tất cả {s} {item}.',
  unknownWpAddSecond:
    '{who1} có {a} {item}. {who2} cho {who1} thêm một số {item}. Bây giờ {who1} có tất cả {s} {item}.',
  unknownWpSubSecond:
    '{who1} có {s} {item}. {who1} cho {who2} một số {item}. Bây giờ {who1} còn {a} {item}.',
  unknownWpSubFirst:
    '{who1} có một số {item}. {who1} cho {who2} {a} {item}. Bây giờ {who1} còn {b} {item}.',
  unknownWpSubPack:
    '{who1} có một số {item}. {who1} cho {who2} {a} {item}. Bây giờ {who1} còn {b} hộp, mỗi hộp có {c} {item}.',
  unknownWpMulBoxes: '{who1} có một số hộp như nhau, mỗi hộp có {n} {item}. Tất cả có {p} {item}.',
  unknownWpMulEach: '{who1} có {n} hộp như nhau, đựng tất cả {p} {item}.',
  unknownWpDivBoxes: '{who1} có {p} {item}. {who1} xếp đều vào một số hộp, mỗi hộp có {q} {item}.',
  unknownWpDivShare:
    '{who1} có một số {item}. {who1} chia đều cho {n} bạn, mỗi bạn được {q} {item}.',
  unknownWpMulSum:
    '{who1} có {a} {item}, {who2} có {b} {item}. Hai bạn gộp lại rồi xếp đều vào các hộp, mỗi hộp {n} {item}.',
  patternNext: 'Các số xếp theo một quy luật. Tìm số còn thiếu nhé: {terms}',
  exprValue: 'Tính giá trị của biểu thức: {text}',
  exprStoryEat: 'Mẹ mua {n} túi, mỗi túi có {p} {item}. Cả nhà đã ăn {e} {item}.',
  // The same p × n − e as bags, in boxes.
  exprStoryBox: 'Mẹ mua {n} hộp, mỗi hộp có {p} {item}. Cả nhà đã ăn {e} {item}.',
  exprStoryShare:
    'Lớp 3A có {a} {item}, lớp 3B có {b} {item}. Hai lớp gộp lại rồi chia đều cho {n} nhóm.',
  // Phase 02: the same (a + b) : n shared between friends, not groups.
  exprStoryShareFriends:
    'Bạn {who1} có {a} {item}, bạn {who2} có {b} {item}. Gộp lại rồi chia đều cho {n} bạn.',
  askEachFriend: 'Mỗi bạn được bao nhiêu {item}?',
  chooseAll: 'Đọc kĩ bốn câu dưới đây.',
  tfExplain: 'Bạn Nam nói:',
  askOther: 'Trước hết, {who} có bao nhiêu {item}?',
  askBoth: 'Hỏi cả hai bạn có tất cả bao nhiêu {item}?',
  pickExpr: 'Bài này giải bằng phép tính nào?',
  askUnit: 'Trước hết, mỗi hộp có mấy {item}?',
  askTotal: 'Vậy {m} hộp như thế có bao nhiêu {item}?',
  askTimes: 'Số {item} ở rổ to gấp mấy lần rổ nhỏ?',
  askMore: 'Rổ to có nhiều hơn rổ nhỏ bao nhiêu {item}?',
  askBoxes: 'Xếp được nhiều nhất mấy hộp đầy?',
  askLeft: 'Còn thừa mấy {item}?',
  askLeftCheck: 'Còn thừa mấy {item}? Nhớ nhé: số dư phải bé hơn {per}.',
  pickBoxesLeft: 'Kết quả nào đúng?',
  askFull: 'Trước hết, có mấy xe chở đủ {per} bạn?',
  askNeed: 'Cần ít nhất mấy xe để chở hết các bạn?',
  askUnknown: 'Số còn thiếu là mấy?',
  askPart: 'Trước hết, {text} bằng bao nhiêu?',
  askTerm: 'Số thứ {pos} là số nào?',
  askValue: 'Biểu thức có giá trị bằng bao nhiêu?',
  askLeftOver: 'Cả nhà còn lại bao nhiêu {item}?',
  askEach: 'Mỗi nhóm được bao nhiêu {item}?',
  pickAllTrue: 'Chạm vào mọi câu đúng, rồi bấm Xong.',
  isItTrue: 'Bạn Nam nói đúng hay sai?',
  fixRem: 'Vậy {total} : {per} thì dư mấy?',
  fixEq: 'Vậy {text} bằng bao nhiêu?',
  fixTimes: 'Vậy {big} gấp mấy lần {small}?',
  fixMore: 'Vậy {big} nhiều hơn {small} bao nhiêu?',
  num: '{n}',
  expr: '{text}',
  qr: '{q} hộp, còn thừa {r}',
  stmtRem: '{total} : {per} = {q} (dư {r})',
  stmtEq: '{text} = {value}',
  stmtTimes: 'Vì {big} {op} {small} = {n} nên số {big} gấp {n} lần số {small}.',
  stmtMore: 'Vì {big} {op} {small} = {d} nên số {big} nhiều hơn số {small} là {d}.',
  item_marble: 'viên bi',
  item_candy: 'cái kẹo',
  item_flower: 'bông hoa',
  item_book: 'quyển sách',
  item_apple: 'quả táo',
  item_fish: 'con cá',
  ...WORD_PROBLEM_CONTEXT_VI,
  ...reasoningFormatStrings.vi,
  ...REASONING_EXTRA_VI,
  ...STORY_QUESTION_VI,
};

const en: Record<keyof typeof vi, string> = {
  wpTimesThenAdd: '{who1} has {a} {item}. {who2} has {n} times as many {item} as {who1}.',
  wpDivideThenAdd: '{who1} has {a} {item}. {who2} has {who1}’s number of {item} divided by {n}.',
  wpMoreThenTotal: '{who1} has {a} {item}. {who2} has {d} more {item} than {who1}.',
  wpLessThenTotal: '{who1} has {a} {item}. {who2} has {d} fewer {item} than {who1}.',
  wpUnitThenTimes: '{boxes} equal boxes hold {total} {item} in all.',
  wpTimesCompare: 'The big basket has {big} {item}, the small one has {small} {item}.',
  wpDifferenceCompare: 'The big basket has {big} {item}, the small one has {small} {item}.',
  divRemFloor: 'There are {total} {item}, packed {per} to a box.',
  divRemCeil: '{total} children go on a trip. Each car takes {per} children.',
  unknownEq: 'Which number is the ?: {text}',
  unknownEqFind: 'Find the missing number: {text}',
  unknownWpAddFirst:
    '{who1} has some {item}. {who2} gives {who1} {a} more {item}. Now {who1} has {s} {item} in all.',
  unknownWpAddSecond:
    '{who1} has {a} {item}. {who2} gives {who1} some more {item}. Now {who1} has {s} {item} in all.',
  unknownWpSubSecond:
    '{who1} has {s} {item}. {who1} gives {who2} some {item}. Now {who1} has {a} {item} left.',
  unknownWpSubFirst:
    '{who1} has some {item}. {who1} gives {who2} {a} {item}. Now {who1} has {b} {item} left.',
  unknownWpSubPack:
    '{who1} has some {item}. {who1} gives {who2} {a} {item}. Now {who1} has {b} boxes left, with {c} {item} in each.',
  unknownWpMulBoxes:
    '{who1} has some equal boxes, with {n} {item} in each. There are {p} {item} in all.',
  unknownWpMulEach: '{who1} has {n} equal boxes holding {p} {item} in all.',
  unknownWpDivBoxes:
    '{who1} has {p} {item}. {who1} packs them equally into some boxes, with {q} {item} in each.',
  unknownWpDivShare:
    '{who1} has some {item}. {who1} shares them equally between {n} friends, and each friend gets {q} {item}.',
  unknownWpMulSum:
    '{who1} has {a} {item} and {who2} has {b} {item}. They pack them together into equal boxes with {n} {item} in each box.',
  patternNext: 'The numbers follow a rule. Find the missing ones: {terms}',
  exprValue: 'Work out the expression: {text}',
  exprStoryEat: 'Mum buys {n} bags with {p} {item} in each. The family eats {e} {item}.',
  exprStoryBox: 'Mum buys {n} boxes with {p} {item} in each. The family eats {e} {item}.',
  exprStoryShare:
    'Class 3A has {a} {item} and class 3B has {b} {item}. The two classes put them together and share them equally between {n} groups.',
  exprStoryShareFriends:
    '{who1} has {a} {item} and {who2} has {b} {item}. They share them all equally between {n} friends.',
  askEachFriend: 'How many {item} does each friend get?',
  chooseAll: 'Read the four sentences carefully.',
  tfExplain: 'Nam says:',
  askOther: 'First, how many {item} does {who} have?',
  askBoth: 'How many {item} do they have altogether?',
  pickExpr: 'Which calculation solves it?',
  askUnit: 'First, how many {item} are in one box?',
  askTotal: 'So how many {item} are in {m} such boxes?',
  askTimes: 'How many times as many {item} does the big basket have as the small one?',
  askMore: 'How many more {item} does the big basket have than the small one?',
  askBoxes: 'How many full boxes at most?',
  askLeft: 'How many {item} are left over?',
  askLeftCheck: 'How many {item} are left over? Remember: the remainder must be less than {per}.',
  pickBoxesLeft: 'Pick the right result:',
  askFull: 'First, how many cars take {per} children each?',
  askNeed: 'How many cars are needed, at least, to take everyone?',
  askUnknown: 'The missing number is:',
  askPart: 'Work out first: {text} = ?',
  askTerm: 'Number {pos} is:',
  askValue: 'The value is:',
  askLeftOver: 'How many {item} are left?',
  askEach: 'How many {item} does each group get?',
  pickAllTrue: 'Tap every true sentence, then Done.',
  isItTrue: 'Is Nam right or wrong?',
  fixRem: 'The right remainder of {total} : {per} is:',
  fixEq: 'The right value of {text} is:',
  fixTimes: 'How many times {small} is {big}?',
  fixMore: 'How much more is {big} than {small}?',
  num: '{n}',
  expr: '{text}',
  qr: '{q} boxes, {r} left over',
  stmtRem: '{total} : {per} = {q} remainder {r}',
  stmtEq: '{text} = {value}',
  stmtTimes: 'Since {big} {op} {small} = {n}, {big} is {n} times {small}.',
  stmtMore: 'Since {big} {op} {small} = {d}, {big} is {d} more than {small}.',
  item_marble: 'marbles',
  item_candy: 'sweets',
  item_flower: 'flowers',
  item_book: 'books',
  item_apple: 'apples',
  item_fish: 'fish',
  ...WORD_PROBLEM_CONTEXT_EN,
  ...reasoningFormatStrings.en,
  ...REASONING_EXTRA_EN,
  ...STORY_QUESTION_EN,
};

const rs = defineStrings('reasoning', { vi, en });

type Key = Parameters<typeof rs>[0];

/** Renders a prompt in the current language; `i:<noun>` params become the translated noun. */
export function renderPrompt(prompt: PromptRef): string {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    params[name] =
      typeof value === 'string' && value.startsWith('i:')
        ? rs(`item_${value.slice(2)}` as Key)
        : value;
  const shown = rs(prompt.key as Key, params);
  // pickExpr with a goal: state the final question first ("Hỏi …? Bài này
  // giải bằng phép tính nào?"), so the calculation has a stated destination.
  const goalKey = prompt.params?.goalKey;
  if (prompt.key !== 'pickExpr' || typeof goalKey !== 'string') return shown;
  const goalParams: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    if (name.startsWith('g_')) goalParams[name.slice(2)] = value;
  const goal = renderPrompt({ key: goalKey, params: goalParams })
    .replace(/^Vậy /, 'Hỏi ')
    .replace(/^So /, '');
  const capital = getLanguage() === 'en' ? goal[0]?.toUpperCase() + goal.slice(1) : goal;
  return `${capital} ${shown}`;
}
