// Large add/sub format strings (Math plan Phase 2): the mental-round,
// compare-results, pick-extreme and three-sum forms for the 4/5-digit
// skills. Plain records merged into the arithmetic strings table, like
// add-sub-format-strings.ts. The compare/sign and max/min prompts are
// reused from the existing table (askCompareSign, cmpLt/cmpEq/cmpGt,
// wpCompareLarge, askMaxResult/askMinResult).
export const addSubLargeFormatStrings = {
  vi: {
    mentalRoundCalc: 'Tính nhẩm: {a} {op} {b}.',
    compareResults: 'So sánh: {a} {op} {b} ? {c} {op} {d}.',
    pickExtreme4: 'Bốn phép tính: {expr1}; {expr2}; {expr3}; {expr4}.',
    threeSumCalc: 'Tính: {a} {op} {b} {op} {c}.',
    // Math plan Phase 3: the unknown / missing-digit / filter / bracket forms.
    missingDigitColumn: 'Tìm chữ số còn thiếu: {top} {op} {bottom} = {result}.',
    askMissingDigitOnes: 'Chữ số còn thiếu ở hàng đơn vị là chữ số nào?',
    askMissingDigitTens: 'Chữ số còn thiếu ở hàng chục là chữ số nào?',
    askMissingDigitHundreds: 'Chữ số còn thiếu ở hàng trăm là chữ số nào?',
    askMissingDigitThousands: 'Chữ số còn thiếu ở hàng nghìn là chữ số nào?',
    askMissingDigitTenThousands: 'Chữ số còn thiếu ở hàng chục nghìn là chữ số nào?',
    filterThresholdStory: 'Bốn phép tính: {expr1}; {expr2}; {expr3}; {expr4}.',
    filterGreater: 'Chọn tất cả các phép tính có kết quả lớn hơn {x}.',
    filterSmaller: 'Chọn tất cả các phép tính có kết quả nhỏ hơn {x}.',
    filterExpr: '{expr}',
    bracketExprSub: 'Tính: {a} − ({b} + {c}).',
    bracketExprAdd: 'Tính: ({a} − {b}) + {c}.',
  },
  en: {
    mentalRoundCalc: 'Work it out in your head: {a} {op} {b}.',
    compareResults: 'Compare: {a} {op} {b} ? {c} {op} {d}.',
    pickExtreme4: 'Four calculations: {expr1}; {expr2}; {expr3}; {expr4}.',
    threeSumCalc: 'Work out: {a} {op} {b} {op} {c}.',
    missingDigitColumn:
      'Work out the column calculation, find the missing digit: {top} {op} {bottom} = {result}.',
    askMissingDigitOnes: 'Which digit is missing in the ones place?',
    askMissingDigitTens: 'Which digit is missing in the tens place?',
    askMissingDigitHundreds: 'Which digit is missing in the hundreds place?',
    askMissingDigitThousands: 'Which digit is missing in the thousands place?',
    askMissingDigitTenThousands: 'Which digit is missing in the ten thousands place?',
    filterThresholdStory: 'Four calculations: {expr1}; {expr2}; {expr3}; {expr4}.',
    filterGreater: 'Choose every calculation with a result greater than {x}.',
    filterSmaller: 'Choose every calculation with a result less than {x}.',
    filterExpr: '{expr}',
    bracketExprSub: 'Work out: {a} − ({b} + {c}).',
    bracketExprAdd: 'Work out: ({a} − {b}) + {c}.',
  },
} as const;
