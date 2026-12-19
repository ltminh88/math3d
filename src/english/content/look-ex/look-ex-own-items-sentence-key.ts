// Sentence keys for the own-written guard tests: a plain key (lower case, no
// punctuation) for exact generated-sentence comparison, and a twin key that also
// drops possessives/articles and counting words, folds we/are to i/is, and folds
// plurals to the singular, so "We have two arms." and "I have an arm." share a key.

const COUNTING_WORDS = new Set(
  (
    'one two three four five six seven eight nine ten eleven twelve thirteen fourteen ' +
    'fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy ' +
    'eighty ninety hundred'
  ).split(' '),
);

const DROPPED_WORDS = new Set(['my', 'our', 'the', 'a', 'an', 'your']);

const IRREGULAR_SINGULARS: Readonly<Record<string, string>> = {
  children: 'child',
  men: 'man',
  women: 'woman',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  people: 'person',
  sheep: 'sheep',
  fish: 'fish',
  buses: 'bus',
  glasses: 'glass',
};

/** Words that end in s but are not plurals (or whose singular keeps the s). */
const KEEP_AS_IS = new Set(['is', 'this', 'yes', 'its', 'his', 'bus', 'glass', 'class', 'always']);

function singularOf(word: string): string {
  const irregular = IRREGULAR_SINGULARS[word];
  if (irregular) return irregular;
  if (KEEP_AS_IS.has(word) || word.length <= 3) return word;
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (/(?:s|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s') && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

/** Lower case, punctuation removed, spaces collapsed: "I kick the ball." → "i kick the ball". */
export function plainSentenceKey(sentence: string): string {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The twin key: plain, then possessives/articles/counts dropped and forms folded. */
export function twinSentenceKey(sentence: string): string {
  return plainSentenceKey(sentence)
    .replace(/'/g, '')
    .split(' ')
    .filter((word) => word !== '' && !DROPPED_WORDS.has(word))
    .filter((word) => !COUNTING_WORDS.has(word) && !/^\d+$/.test(word))
    .map((word) => (word === 'we' ? 'i' : word === 'are' ? 'is' : singularOf(word)))
    .join(' ');
}
