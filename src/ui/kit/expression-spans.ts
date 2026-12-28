// Keep a sum whole on its line: "(21 + 2) × 4 − 86" split after "× 4" reads
// as a second sum on the line below. Each expression (and a short number
// with its unit, "7 cm") goes into an inline-block span capped at the
// column width, so it moves to the next line in one piece when it fits
// there, and still wraps inside itself when it is longer than the column.
// The marks that touch it ride inside the span: the punctuation right after
// it, so a full stop never drops to a line of its own, and the quotation
// marks or brackets around it. textContent is unchanged.
//
// A number is digits, "?" (a missing digit: "2??7", "4?0", a lone "?") and
// the narrow no-break space that groups thousands ("4 345"), so a span
// boundary never falls inside one. A comma between digits belongs to the
// number too ("1,000" in the English length-ladder hint). An operator
// always stands between spaces in a sum, so the colon of "dấu ?:" or
// "nhân 10: 1 m" is never read as division; a digital time ("13:00") is
// recognised on its own. An operand may carry its unit ("200 ml × 2"), and
// may be an empty box or dots to fill in ("11 × □ = 55", "1 giờ = … phút");
// a comparison blank or sign joins two sides the same way ("102 ☐ 944",
// "761 ☐ 200 + 50 + 4"). Time words count as units only inside a sum, so a
// clock reading in prose ("7 giờ 30 phút") stays plain text.
//
// A word with hyphens is one piece as well, with the number before it: a line
// may break after a hyphen, and "6 xăng-ti-" over "mét" reads as metres. The
// "vuông" of a square unit belongs to it: without it the area is a length.
//
// A sum may be longer than its line ("1 m = 10 dm = 100 cm = 1 000 mm"). Each
// number in it is a piece with its unit, so the line breaks at a sign then.
import './expression-spans.css';

export interface TextPart {
  text: string;
  expr: boolean;
  /** The last two words of a sentence ending in a lone mark: never split. */
  nowrap?: boolean;
}

const NUMBER = String.raw`[\d?](?:[\d?]|[,\u202F](?=[\d?]))*`;
const TIME = String.raw`(?<!\d)\d{1,2}:\d{2}(?!\d)`;
const UNIT = String.raw`(?:dm²|cm²|m²|dm|cm|mm|km|kg|ml|°C|m|g|l|%)(?![\p{L}])`;
const TIME_UNIT = String.raw`(?:giờ|phút|giây)(?![\p{L}])`;
// An operand: a number, a digital time or a blank to fill in, brackets
// allowed, an optional unit.
const OPERAND = String.raw`\(?(?:${TIME}|${NUMBER}|[☐□…])(?: ?(?:${UNIT}|${TIME_UNIT}))?\)?`;
// A sum: operands joined by spaced operators, a comparison blank or sign, or
// "=", at least one join, so "1 m = 10 dm = 100 cm" and
// "200 ml × 2 + 200 ml = ?" each stay whole.
const SUM = String.raw`${OPERAND}(?: (?:[+\-−×÷:☐<>]) ${OPERAND}| ?= ?${OPERAND})+`;
// A short number with its unit stays together too.
const WITH_UNIT = `${NUMBER} ?${UNIT}`;
const HYPHENATED = String.raw`(?:${NUMBER} )?\p{L}+(?:-\p{L}+)+(?: vuông(?![\p{L}]))?`;
// A sentence ending in a lone mark ("... thay cho dấu ?", "... vào ô □"):
// the mark used to drop to a line of its own, so the last two words travel
// together. A mark with words after it ("dấu ?: ...", "dấu ? thứ nhất")
// is not a tail and stays plain.
const TAIL = String.raw`\p{L}+ (?:\?|□)(?:[.,!;](?=$| )|(?=$))`;
const EXPRESSION = new RegExp(`${SUM}|${TIME}|${WITH_UNIT}|${HYPHENATED}|${TAIL}`, 'gu');
const TAIL_ONLY = new RegExp(`^${TAIL}$`, 'u');
const MARKS_BEFORE = /[“‘"(]+$/;
const MARKS_AFTER = /^[”’")]*[.,?!;:]?/;
const MEASURE = new RegExp(String.raw`(\(?${NUMBER} ?${UNIT}\)?[.,?!;:]?)`, 'gu');

/** The text as plain runs and expression runs, in order, nothing lost. */
export function splitExpressions(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  for (const match of text.matchAll(EXPRESSION)) {
    let start = match.index;
    let end = start + match[0].length;
    // Marks touching the expression belong inside its span.
    if (!TAIL_ONLY.test(match[0])) {
      start -= text.slice(at, start).match(MARKS_BEFORE)?.[0].length ?? 0;
      end += text.slice(end).match(MARKS_AFTER)?.[0].length ?? 0;
    }
    if (start > at) parts.push({ text: text.slice(at, start), expr: false });
    const piece = text.slice(start, end);
    parts.push({ text: piece, expr: true, nowrap: TAIL_ONLY.test(piece) });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), expr: false });
  return parts;
}

/** One expression on one line; one longer than the line keeps its numbers and units together. */
function pieceOf(text: string, doc: Document, nowrap = false): HTMLElement {
  const span = doc.createElement('span');
  span.className = nowrap ? 'kit-expr kit-expr--nowrap' : 'kit-expr';
  const runs = text.split(MEASURE);
  if (runs.length === 1 || runs[1] === text) span.textContent = text;
  else for (const [i, run] of runs.entries()) if (run) span.append(i % 2 ? pieceOf(run, doc) : run);
  return span;
}

/**
 * Fill `host` with `text`, each expression wrapped in a `.kit-expr` span. A `lead` (the tick
 * of a finished step) shares one piece of text with the first part, which gets no span: a
 * line may always break before a span, so the tick used to stay behind on the line above.
 */
export function setExpressionText(
  host: HTMLElement,
  text: string,
  doc: Document = document,
  lead = '',
): void {
  // Text first: Safari up to 26 does not see a span that fills an empty host, so a style that asks
  // whether there is a remark, ":has(.feedback:not(:empty))", would not apply.
  host.textContent = lead + text;
  host.replaceChildren?.();
  for (const [i, part] of splitExpressions(text).entries()) {
    const before = i === 0 ? lead : '';
    if (!part.expr || before) {
      host.append(before + part.text);
      continue;
    }
    host.append(pieceOf(part.text, doc, part.nowrap));
  }
}
