// Reading a number aloud in Vietnamese (KNTT wording for grades 1–3): "lẻ" for a zero tens,
// "mốt" / "tư" / "lăm" for 1 / 4 / 5 after a tens, "không trăm" for a zero hundreds inside a
// 4–5 digit number, "mười nghìn" for 10 000, "một trăm nghìn" for 100 000. Pure helper;
// the hand-written oracle table lives in number-words-vi.test.ts.
const ONES = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'] as const;

/** The ones digit after a tens: 1 → "mốt", 4 → "tư", 5 → "lăm", else the plain word. */
const onesAfterTens = (o: number): string =>
  o === 1 ? 'mốt' : o === 4 ? 'tư' : o === 5 ? 'lăm' : (ONES[o] ?? '');

/** Tens + ones of a group: "mười lăm", "hai mươi mốt"; after a hundreds a zero tens
    shows as "lẻ năm", without one it is just "năm". */
function readTensOnes(t: number, o: number, afterHundreds: boolean): string {
  if (t === 0) return o === 0 ? '' : afterHundreds ? `lẻ ${ONES[o]}` : (ONES[o] ?? '');
  if (t === 1) return o === 0 ? 'mười' : `mười ${o === 5 ? 'lăm' : ONES[o]}`;
  return o === 0 ? `${ONES[t]} mươi` : `${ONES[t]} mươi ${onesAfterTens(o)}`;
}

/** A 1–999 group: "một trăm lẻ năm", "mười lăm", "hai mươi mốt", "năm". */
function readBelowThousand(n: number): string {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  const hundreds = h > 0 ? `${ONES[h]} trăm` : '';
  const rest = readTensOnes(t, o, h > 0);
  if (hundreds === '') return rest;
  return rest === '' ? hundreds : `${hundreds} ${rest}`;
}

/** The units group after "nghìn": a zero hundreds shows as "không trăm ...". */
function readUnitsGroup(n: number): string {
  if (n === 0) return '';
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `không trăm ${readTensOnes(t, o, true)}`;
  }
  return readBelowThousand(n);
}

/** Vietnamese words for 0–100 000 ("một trăm nghìn" at the top). */
export function numberToVietnameseWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100000)
    throw new RangeError(`numberToVietnameseWords needs 0-100000, got ${n}`);
  if (n === 0) return 'không';
  const thousands = Math.floor(n / 1000);
  const units = n % 1000;
  if (thousands === 0) return readBelowThousand(n);
  const head = `${readBelowThousand(thousands)} nghìn`;
  const tail = readUnitsGroup(units);
  return tail === '' ? head : `${head} ${tail}`;
}

const WORD_VALUE: Readonly<Record<string, number>> = {
  một: 1,
  hai: 2,
  ba: 3,
  bốn: 4,
  năm: 5,
  sáu: 6,
  bảy: 7,
  tám: 8,
  chín: 9,
  mốt: 1,
  tư: 4,
  lăm: 5,
};

/** Tens + ones words ("lẻ năm", "mười lăm", "hai mươi mốt", "năm"); null if unreadable. */
function parseTensOnes(words: string): number | null {
  if (words === '') return 0;
  if (words.startsWith('lẻ ')) return WORD_VALUE[words.slice(3)] ?? null;
  if (words === 'mười') return 10;
  if (words.startsWith('mười ')) {
    const ones = WORD_VALUE[words.slice('mười '.length)];
    return ones === undefined ? null : 10 + ones;
  }
  const muoi = words.indexOf(' mươi');
  if (muoi !== -1) {
    const tens = WORD_VALUE[words.slice(0, muoi)];
    const rest = words.slice(muoi + ' mươi'.length).trim();
    const ones = rest === '' ? 0 : WORD_VALUE[rest];
    return tens === undefined || ones === undefined ? null : tens * 10 + ones;
  }
  return WORD_VALUE[words] ?? null;
}

/** A 0–999 group ("một trăm lẻ năm", "không trăm mười lăm", "năm"); null if unreadable. */
function parseBelowThousand(words: string): number | null {
  const tram = words.indexOf(' trăm');
  if (tram === -1) return parseTensOnes(words);
  const head = words.slice(0, tram);
  const hundreds = head === 'không' ? 0 : WORD_VALUE[head];
  const rest = parseTensOnes(words.slice(tram + ' trăm'.length).trim());
  return hundreds === undefined || rest === null ? null : hundreds * 100 + rest;
}

/**
 * The number a Vietnamese reading names, or null when the words are not a reading
 * this game produces. English mode uses it to re-read the stored Vietnamese words
 * in English at display time; anything unreadable is shown as stored.
 */
export function vietnameseWordsToNumber(words: string): number | null {
  if (words === 'không') return 0;
  const nghin = words.indexOf(' nghìn');
  let n: number | null;
  if (nghin === -1) {
    n = parseBelowThousand(words);
  } else {
    const thousands = parseBelowThousand(words.slice(0, nghin));
    const tail = words.slice(nghin + ' nghìn'.length).trim();
    const units = tail === '' ? 0 : parseBelowThousand(tail);
    n = thousands === null || units === null ? null : thousands * 1000 + units;
  }
  // Only the canonical reading counts: a near-miss ("một trăm năm") is not a number here.
  return n !== null && n >= 1 && n <= 100000 && numberToVietnameseWords(n) === words ? n : null;
}
