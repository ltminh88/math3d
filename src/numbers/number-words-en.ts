// English number words for the read-aloud area options (12–19 in use; the
// helper covers 0–99 so a wider range never falls back to Vietnamese).
const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 0–99 in English words: 13 → "thirteen", 42 → "forty-two". */
export function numberToEnglishWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 99)
    throw new RangeError(`numberToEnglishWords needs 0-99, got ${n}`);
  if (n < 20) return ONES[n] as string;
  const [t, u] = [Math.floor(n / 10), n % 10];
  return u === 0 ? (TENS[t] as string) : `${TENS[t]}-${ONES[u]}`;
}
