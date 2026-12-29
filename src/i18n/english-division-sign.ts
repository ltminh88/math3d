// English writes division with ÷; Vietnamese keeps : as the book does. Item data
// always stores :, so English display swaps it here: a " : " standing between two
// operands (a digit, □, ? or a closing bracket before; a digit, □, ? or an opening
// bracket after), and a bare ":" — the sign button on its own. Sentence colons and
// clock times ("7:30") never match: they have no spaces around them, or no operand
// before them.
const DIVISION_BETWEEN_OPERANDS = /(?<=[\d□?)\]]) : (?=[\d□?([])/g;

export function applyEnglishDivisionSign(text: string): string {
  if (text === ':') return '÷';
  return text.replace(DIVISION_BETWEEN_OPERANDS, ' ÷ ');
}
