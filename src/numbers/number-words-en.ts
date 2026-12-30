// English number words: the read-aloud area options (12–19 in use) and, in English
// mode, the grade-3 read/write-the-number questions, whose data keeps the Vietnamese
// reading and is swapped at display time. British style: "and" before the tens and
// ones when a hundreds or thousands part stands before them, no commas, tens and
// ones joined by a hyphen — 615 "six hundred and fifteen", 6 015 "six thousand and
// fifteen", 61 234 "sixty-one thousand two hundred and thirty-four".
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

/** 0–99: 13 → "thirteen", 42 → "forty-two". */
function belowHundred(n: number): string {
  if (n < 20) return ONES[n] as string;
  const [t, u] = [Math.floor(n / 10), n % 10];
  return u === 0 ? (TENS[t] as string) : `${TENS[t]}-${ONES[u]}`;
}

/** 0–999: 700 → "seven hundred", 615 → "six hundred and fifteen". */
function belowThousand(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h === 0) return belowHundred(n);
  const hundreds = `${ONES[h]} hundred`;
  return rest === 0 ? hundreds : `${hundreds} and ${belowHundred(rest)}`;
}

/** 0–100 000 in English words: 100 000 → "one hundred thousand". */
export function numberToEnglishWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100000)
    throw new RangeError(`numberToEnglishWords needs 0-100000, got ${n}`);
  const thousands = Math.floor(n / 1000);
  const units = n % 1000;
  if (thousands === 0) return belowThousand(n);
  const head = `${belowThousand(thousands)} thousand`;
  if (units === 0) return head;
  // No hundreds in the units group: "and" joins it straight to the thousands.
  return units < 100 ? `${head} and ${belowHundred(units)}` : `${head} ${belowThousand(units)}`;
}
