// Table-fact strings (Math plan Phase 8): the ×1 / :1 / ×0 / 0 : n rules and the
// compare, factor-pair and grid forms. Merged into the arithmetic strings table;
// the true/false form reuses errorMul/errorDiv, the filter form reuses the Phase 3
// filter keys, and the sign prompt reuses askCompareSign.
export const tableExtraStrings = {
  vi: {
    zeroOneCalc: 'Tính nhẩm: {a} {op} {b}.',
    zeroOneMissing: 'Tìm số còn thiếu: {expr}.',
    tableCompare: 'So sánh: {left} ? {right}.',
    factorPairStory: 'Trong các phép nhân dưới đây, chỉ có một phép nhân có tích bằng {p}.',
    askFactorPair: 'Đó là phép nhân nào?',
    mulPair: '{a} × {b}',
    gridReadStory:
      'Đây là một phần của bảng nhân. Số trong mỗi ô bằng số ở đầu hàng nhân với số ở đầu cột.',
    askGridCell: 'Ô có dấu ? là số nào?',
  },
  en: {
    zeroOneCalc: 'Work it out in your head: {a} {op} {b}.',
    zeroOneMissing: 'Find the missing number: {expr}.',
    tableCompare: 'Compare: {left} ? {right}.',
    factorPairStory: 'Only one of these multiplications has the product {p}.',
    askFactorPair: 'Which one is it?',
    mulPair: '{a} × {b}',
    gridReadStory:
      'This is part of the times table. Each cell is the number at the start of its row times the number at the top of its column.',
    askGridCell: 'Which number goes in the cell with the ?',
  },
} as const;
