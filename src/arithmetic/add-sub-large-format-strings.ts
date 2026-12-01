// Large add/sub format strings (Math plan Phase 2): the mental-round,
// compare-results, pick-extreme and three-sum forms for the 4/5-digit
// skills. Plain records merged into the arithmetic strings table, like
// add-sub-format-strings.ts. The compare/sign and max/min prompts are
// reused from the existing table (askCompareSign, cmpLt/cmpEq/cmpGt,
// wpCompareLarge, askMaxResult/askMinResult).
export const addSubLargeFormatStrings = {
  vi: {
    mentalRoundCalc: 'Nhẩm nhanh: {a} {op} {b}.',
    compareResults: 'So sánh: {a} {op} {b} ? {c} {op} {d}.',
    pickExtreme4: 'Bốn phép tính: {expr1}; {expr2}; {expr3}; {expr4}.',
    threeSumCalc: 'Tính: {a} {op} {b} {op} {c}.',
  },
  en: {
    mentalRoundCalc: 'Work it out in your head: {a} {op} {b}.',
    compareResults: 'Compare: {a} {op} {b} ? {c} {op} {d}.',
    pickExtreme4: 'Four calculations: {expr1}; {expr2}; {expr3}; {expr4}.',
    threeSumCalc: 'Work out: {a} {op} {b} {op} {c}.',
  },
} as const;
