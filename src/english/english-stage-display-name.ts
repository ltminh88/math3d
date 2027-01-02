// What an English stage is called on screen, in the language of the screen.
// The book's own stage names stay as they are in the content; this table is
// the one place that turns a name like "Ôn tập 1" or "A–D nhận biết" into
// the words a child reads on a card and in the run. A name the table does
// not know stands as it always has, wrapped as letters.
import type { Language } from '../i18n/i18n';

// A range like A–D is one word: the joiners stop a card breaking it after the dash.
const unbroken = (text: string): string => text.replaceAll('–', '\u2060–\u2060');

function englishName(name: string): string {
  const review = /^Ôn tập (\d+)$/.exec(name);
  if (review) return `Review ${review[1]}`;
  const spot = /^(.+) nhận biết$/.exec(name);
  if (spot) return `Letters ${spot[1]} · Spot them`;
  const spelling = /^A–Z · Xếp chữ (\d+)$/.exec(name);
  if (spelling) return `Letters A–Z · Spelling ${spelling[1]}`;
  return `Letters ${name}`;
}

export function englishStageDisplayName(name: string, lang: Language): string {
  if (lang === 'en') return unbroken(englishName(name));
  if (/^Ôn tập \d+$/.test(name)) return name;
  return `Chữ ${name}`;
}
