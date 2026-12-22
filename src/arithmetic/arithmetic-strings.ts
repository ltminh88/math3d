// Texts of arithmetic items for 7-9 year olds (vi source, KNTT terms; en mirror).
// Keys not found here come from reasoning-strings.ts ('stmtEq').
import { renderPromptWith, type Translator } from '../geometry/geometry-strings';
import { defineStrings, getLanguage } from '../i18n/i18n';
import { formatDigitRuns, formatNumber, groupWithBlank } from '../numbers/numbers-format';
import { renderPrompt as renderReasoningPrompt } from '../reasoning/reasoning-strings';
import type { PromptRef } from '../reasoning/reasoning-types';
import { addSubFormatStrings } from './add-sub-format-strings';
import { addSubLargeFormatStrings } from './add-sub-large-format-strings';
import { arithmeticOwnerStrings } from './arithmetic-owner-strings';
import { arithmeticOwnerVerbStrings } from './arithmetic-owner-verb-strings';
import { arithmeticExtraStrings } from './arithmetic-strings-extra';
import { arithmeticWordProblemStrings } from './arithmetic-word-problem-strings';
import { tableExtraStrings } from './table-extra-strings';

const vi = {
  addCalc: 'Tính: {a} + {b}.',
  subCalc: 'Tính: {a} − {b}.',
  mentalCalc: 'Tính nhẩm: {expr}.',
  mentalMissing: 'Tính nhẩm: {expr}.',
  chainCalc: 'Tính: {expr}.',
  errorAdd: '{name} tính: {a} + {b} = {shown}.',
  errorSub: '{name} tính: {a} − {b} = {shown}.',
  missingDigit: 'Tìm chữ số còn thiếu: {equation}',
  mulCalc: 'Tính: {a} × {b}.',
  divCalc: 'Tính: {a} : {b}.',
  divRemainderCalc: 'Tính: {a} : {b}.',
  askSpent: 'Mua hết tất cả bao nhiêu đồng?',
  askChange: 'Người bán thối lại bao nhiêu đồng?',
  askMaxResult: 'Kết quả nào lớn nhất?',
  askMinResult: 'Kết quả nào bé nhất?',
  errorMul: '{name} tính: {a} × {b} = {shown}.',
  errorDiv: '{name} tính: {a} : {b} = {shown}.',
  askSum: 'Tổng bằng bao nhiêu?',
  askDiff: 'Hiệu bằng bao nhiêu?',
  askResult: 'Kết quả là bao nhiêu?',
  askFirst: 'Tính {expr} bằng bao nhiêu?',
  askTotal: 'Hỏi {name} có tất cả bao nhiêu {item}?',
  askLeft: 'Hỏi {name} còn lại bao nhiêu {item}?',
  askMore: 'Hỏi {name} có nhiều hơn {name2} bao nhiêu {item}?',
  askNeedMore: 'Hỏi {name} cần thêm bao nhiêu {item}?',
  askStart: 'Hỏi lúc đầu {name} có bao nhiêu {item}?',
  askFewer: 'Hỏi {name2} có ít hơn {name} bao nhiêu {item}?',
  askAfterBuy: 'Sau khi mua thêm, {name} có tất cả bao nhiêu {item}?',
  askAfterFirstBuy: 'Sau lần mua thứ nhất, {name} có tất cả bao nhiêu {item}?',
  askAfterHarvest: 'Sau khi thu hoạch thêm, {name} có tất cả bao nhiêu {item}?',
  askAfterFirstHarvest: 'Sau lần thu hoạch thứ nhất, {name} có tất cả bao nhiêu {item}?',
  askAfterProduce: 'Sau khi sản xuất thêm, {name} có tất cả bao nhiêu {item}?',
  askAfterFirstProduce: 'Sau lần sản xuất thứ nhất, {name} có tất cả bao nhiêu {item}?',
  askTotalBoughtRice: 'Kho nhập về tất cả bao nhiêu kg gạo?',
  askTotalBoughtBooks: 'Kho sách nhập về tất cả bao nhiêu quyển sách?',
  askTotalBoughtSchool: 'Trường mua về tất cả bao nhiêu quyển sách?',
  askFinalLeftBig: 'Cuối cùng còn lại bao nhiêu {item}?',
  askTotalRice: 'Hỏi kho B có tất cả bao nhiêu kg gạo?',
  askTotalBooks: 'Hỏi thư viện B có tất cả bao nhiêu quyển sách?',
  askTotalStudents: 'Hỏi trường B có tất cả bao nhiêu học sinh?',
  askFinalTotal: 'Cuối cùng {name} có tất cả bao nhiêu {item}?',
  askFinalLeft: 'Cuối cùng {name} còn lại bao nhiêu {item}?',
  askMissingDigit: 'Chữ số còn thiếu là mấy?',
  askMissingNumber: 'Số còn thiếu là bao nhiêu?',
  isNameTrue: 'Bạn {name} tính đúng hay sai?',
  askCorrect: 'Kết quả đúng là bao nhiêu?',
  askProduct: 'Tích bằng bao nhiêu?',
  askQuotient: 'Thương bằng bao nhiêu?',
  askRemainder: 'Số dư bằng bao nhiêu?',
  askEach: 'Hỏi mỗi bạn được bao nhiêu {item}?',
  askBoxes: 'Hỏi cần ít nhất bao nhiêu hộp để đựng hết?',
  askFullBoxes: 'Hỏi xếp được đầy bao nhiêu hộp?',
  askLeftover: 'Hỏi còn dư bao nhiêu {item}?',
  ...arithmeticWordProblemStrings.vi,
  ...arithmeticOwnerStrings.vi,
  ...arithmeticOwnerVerbStrings.vi,
  // Boost Phase 1A formats (add-sub-format-strings.ts).
  ...addSubFormatStrings.vi,
  // Math plan Phase 2 large forms (add-sub-large-format-strings.ts).
  ...addSubLargeFormatStrings.vi,
  ...tableExtraStrings.vi,
  // M2 second situations (arithmetic-strings-extra.ts).
  ...arithmeticExtraStrings.vi,
};

const en = {
  addCalc: 'Work out: {a} + {b}.',
  subCalc: 'Work out: {a} − {b}.',
  mentalCalc: 'Work it out in your head: {expr}.',
  mentalMissing: 'Work it out in your head: {expr}.',
  chainCalc: 'Work out: {expr}.',
  errorAdd: '{name} worked out: {a} + {b} = {shown}.',
  errorSub: '{name} worked out: {a} − {b} = {shown}.',
  missingDigit: 'Find the missing digit: {equation}',
  mulCalc: 'Work out: {a} × {b}.',
  divCalc: 'Work out: {a} : {b}.',
  divRemainderCalc: 'Work out: {a} : {b}.',
  askSpent: 'How many dong did the shopping cost in all?',
  askChange: 'How many dong does the seller give back?',
  askMaxResult: 'Which result is the biggest?',
  askMinResult: 'Which result is the smallest?',
  errorMul: '{name} worked out: {a} × {b} = {shown}.',
  errorDiv: '{name} worked out: {a} : {b} = {shown}.',
  askSum: 'What is the sum?',
  askDiff: 'What is the difference?',
  askResult: 'What is the result?',
  askFirst: 'What is {expr}?',
  askTotal: 'How many {item} does {name} have in all?',
  askLeft: 'How many {item} does {name} have left?',
  askMore: 'How many more {item} does {name} have than {name2}?',
  askNeedMore: 'How many more {item} does {name} need?',
  askStart: 'How many {item} did {name} have at first?',
  askFewer: 'How many fewer {item} does {name2} have than {name}?',
  askAfterBuy: 'After buying more, how many {item} does {name} have in all?',
  askAfterFirstBuy: 'After the first purchase, how many {item} does {name} have in all?',
  askAfterHarvest: 'After harvesting more, how many {item} does {name} have in all?',
  askAfterFirstHarvest: 'After the first harvest, how many {item} does {name} have in all?',
  askAfterProduce: 'After producing more, how many {item} does {name} have in all?',
  askAfterFirstProduce: 'After the first production, how many {item} does {name} have in all?',
  askTotalBoughtRice: 'How many kg of rice did the warehouse take in?',
  askTotalBoughtBooks: 'How many books did the book warehouse take in?',
  askTotalBoughtSchool: 'How many books did the school buy in all?',
  askFinalLeftBig: 'In the end, how many {item} are left?',
  askTotalRice: 'How many kg of rice does warehouse B have in all?',
  askTotalBooks: 'How many books does library B have in all?',
  askTotalStudents: 'How many students does school B have in all?',
  askFinalTotal: 'In the end, how many {item} does {name} have in all?',
  askFinalLeft: 'In the end, how many {item} does {name} have left?',
  askMissingDigit: 'What is the missing digit?',
  askMissingNumber: 'What is the missing number?',
  isNameTrue: 'Did {name} work it out right or wrong?',
  askCorrect: 'What is the right answer?',
  askProduct: 'What is the product?',
  askQuotient: 'What is the quotient?',
  askRemainder: 'What is the remainder?',
  askEach: 'How many {item} does each friend get?',
  askBoxes: 'How many boxes are needed at least to hold them all?',
  askFullBoxes: 'How many boxes are filled completely?',
  askLeftover: 'How many {item} are left over?',
  ...arithmeticWordProblemStrings.en,
  ...arithmeticOwnerStrings.en,
  ...arithmeticOwnerVerbStrings.en,
  // Boost Phase 1A formats (add-sub-format-strings.ts).
  ...addSubFormatStrings.en,
  // Math plan Phase 2 large forms (add-sub-large-format-strings.ts).
  ...addSubLargeFormatStrings.en,
  ...tableExtraStrings.en,
  // M2 second situations (arithmetic-strings-extra.ts).
  ...arithmeticExtraStrings.en,
};

const ns = defineStrings('arithmetic', { vi, en });

type Key = Parameters<typeof ns>[0];

/** Display copy of a prompt: numbers ≥ 1000 render SGK-grouped, data stays plain digits. */
function displayPrompt(prompt: PromptRef): PromptRef {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    params[name] =
      typeof value === 'number'
        ? formatNumber(value)
        : typeof value === 'string'
          ? value.includes('?')
            ? groupWithBlank(value)
            : formatDigitRuns(value)
          : value;
  // Number-line jumps read as directions, never as signed numbers a grade-3
  // child has not met: "+50, +6" → "tiến 50 đơn vị, rồi tiến 6 đơn vị" /
  // "forward 50, then forward 6" ("nhảy tới 60" would read as landing on 60).
  if (prompt.key === 'numberLineJumps' && typeof params.jumps === 'string') {
    const en = getLanguage() === 'en';
    params.jumps = params.jumps
      .split(', ')
      .map((jump, i) => {
        const back = jump.startsWith('-');
        const word = en ? (back ? 'back' : 'forward') : back ? 'lùi' : 'tiến';
        const then = i === 0 ? '' : en ? 'then ' : 'rồi ';
        const unit = en ? '' : ' đơn vị';
        return `${then}${word} ${jump.replace(/^[+-]/, '')}${unit}`;
      })
      .join(', ');
  }
  return { ...prompt, params };
}

/**
 * Renders an arithmetic prompt; 'stmtEq' comes from reasoning. Every number the child
 * sees is grouped SGK-style (12 345, 70 000 + 7 000) — the params themselves stay plain,
 * so oracles and the number pad keep comparing numbers.
 */
export const renderArithmeticPrompt = (prompt: PromptRef): string => {
  const shown = displayPrompt(prompt);
  if (shown.key in vi) return renderPromptWith(ns as Translator, shown);
  return renderReasoningPrompt(shown);
};

export type ArithmeticKey = Key;
