// Keep a sum whole on its line: "(21 + 2) × 4 − 86" split after "× 4" reads
// as a second sum on the line below. Each expression (and a short number
// with its unit, "7 cm") goes into an inline-block span capped at the
// column width, so it moves to the next line in one piece when it fits
// there, and still wraps inside itself when it is longer than the column.
// The punctuation right after it rides inside the span, so a full stop
// never drops to a line of its own. textContent is unchanged.
import './expression-spans.css';

export interface TextPart {
  text: string;
  expr: boolean;
}

const NUMBER = String.raw`\d(?:[\d ]*\d)?`;
// A sum: numbers joined by operators, brackets allowed, an optional
// "= answer" (or "= ?") tail, and "?" as the missing number.
const OPERAND = String.raw`(?:\?|\(?${NUMBER}\)?)`;
const SUM = String.raw`${OPERAND}(?:\s*[+\-−×:]\s*${OPERAND})+(?:\s*=\s*${OPERAND}(?:\s*[+\-−×:]\s*${OPERAND})*)?`;
// A short number with its unit stays together too.
const WITH_UNIT = String.raw`${NUMBER}\s*(?:cm²|m²|cm|mm|km|kg|ml|°C|m|g|l|%)(?![\p{L}])`;
const EXPRESSION = new RegExp(`${SUM}|${WITH_UNIT}`, 'gu');
const TRAILING_PUNCT = /^[.,?!;:]/;

/** The text as plain runs and expression runs, in order, nothing lost. */
export function splitExpressions(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  for (const match of text.matchAll(EXPRESSION)) {
    let end = match.index + match[0].length;
    // Punctuation touching the expression belongs inside its span.
    if (TRAILING_PUNCT.test(text[end] ?? '')) end += 1;
    if (match.index > at) parts.push({ text: text.slice(at, match.index), expr: false });
    parts.push({ text: text.slice(match.index, end), expr: true });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), expr: false });
  return parts;
}

/** Fill `host` with `text`, each expression wrapped in a `.kit-expr` span. */
export function setExpressionText(host: HTMLElement, text: string, doc: Document = document): void {
  for (const part of splitExpressions(text)) {
    if (!part.expr) {
      host.append(part.text);
      continue;
    }
    const span = doc.createElement('span');
    span.className = 'kit-expr';
    span.textContent = part.text;
    host.append(span);
  }
}
