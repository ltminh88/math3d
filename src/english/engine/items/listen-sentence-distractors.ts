// The one-word distractors a listen-choose-sentence sentence can build:
// the 'noun' and 'verb-colour' swap forms, their tables and their
// candidates. The forms and their banks are explained in the header of
// listen-sentence-item.ts, which owns the banks and the generator.

export type SwapMode = 'free' | 'frame';
export type SwapForm = 'noun' | 'verb-colour';

const VERB_SWAPS: Readonly<Record<string, string>> = {
  likes: 'has',
  like: 'have',
  "He's": "She's",
  "She's": "He's",
  he: 'she',
  she: 'he',
};

/** Places that fit each preposition in the U12 "We're …" sentences: the bank
 * pairs 'park' only with 'in', but "We're at the park" is good English, so
 * the noun form may swap 'beach'→'park' under 'at' — never the reverse under
 * 'in' ("We're in the beach" is wrong). */
const PLACE_COMPAT: Readonly<Record<string, readonly string[]>> = {
  at: ['beach', 'park'],
  in: ['park'],
};

/** Possible replacement last words for `words` (never the word itself). */
function nounCandidates(
  words: readonly string[],
  bank: readonly (readonly string[])[],
  mode: SwapMode,
): string[] {
  const last = words[words.length - 1] as string;
  const raw =
    mode === 'free'
      ? bank.map((s) => s[s.length - 1] as string)
      : bank
          .filter(
            (s) => s.length === words.length && s.slice(0, -1).every((w, i) => w === words[i]),
          )
          .map((s) => s[s.length - 1] as string);
  // U12 "We're at/in the …": the place table above adds the swaps the bank's
  // own frames cannot express ("We're at the beach" → "We're at the park").
  if (words[0] === "We're" && words.length === 4) {
    raw.push(...(PLACE_COMPAT[words[1] as string] ?? []));
  }
  return [...new Set(raw)].filter((w) => w !== last);
}

/** Possible (position, replacement) pairs for the verb-colour form. */
function verbColourCandidates(
  words: readonly string[],
  isQuestionBank: boolean,
): { index: number; replacement: string }[] {
  const out: { index: number; replacement: string }[] = [];
  words.forEach((word, index) => {
    const replacement = VERB_SWAPS[word];
    if (replacement) out.push({ index, replacement });
    // can↔can't only in declarative sentences (bank 1): a negative question
    // would read as a trick, not a listening check.
    if (!isQuestionBank && word === 'can') out.push({ index, replacement: "can't" });
    if (!isQuestionBank && word === "can't") out.push({ index, replacement: 'can' });
  });
  return out;
}

/** Every one-word distractor `words` can build, with its form attached. */
export function distractorOptions(
  words: readonly string[],
  bank: readonly (readonly string[])[],
  mode: SwapMode,
  isQuestionBank: boolean,
): { text: string; form: SwapForm }[] {
  const sentence = words.join(' ');
  const out: { text: string; form: SwapForm }[] = [];
  for (const candidate of nounCandidates(words, bank, mode)) {
    const swapped = [...words];
    swapped[swapped.length - 1] = candidate;
    out.push({ text: swapped.join(' '), form: 'noun' });
  }
  for (const { index, replacement } of verbColourCandidates(words, isQuestionBank)) {
    const swapped = [...words];
    swapped[index] = replacement;
    out.push({ text: swapped.join(' '), form: 'verb-colour' });
  }
  return out.filter((o) => o.text !== sentence);
}
