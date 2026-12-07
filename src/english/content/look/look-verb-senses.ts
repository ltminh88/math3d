// Bank words glossed as nouns that a sentence also uses as verbs: "cook" is
// the U3 job (đầu bếp) and "fish" the U10 food (cá), but U12 asks "Can you
// cook?" / "Can you fish?". The gloss line shows the verb sense when the word
// follows a subject or a modal in the item's text.

/** Verb gloss for a bank word whose bank gloss is the noun. */
export const LOOK_VERB_SENSES: Readonly<Record<string, string>> = {
  cook: 'nấu ăn',
  fish: 'câu cá',
};

const VERB_CUES = ['i', 'you', 'we', 'they', 'he', 'she', 'can', "can't", "don't", "let's"];

/** The verb gloss of `word` when `text` uses it as a verb, else `undefined`. */
export function verbSenseGloss(word: string, text: string): string | undefined {
  const vi = LOOK_VERB_SENSES[word];
  if (!vi) return undefined;
  const cue = new RegExp(`(?:^|[\\s,.?!])(?:${VERB_CUES.join('|')})\\s+${word}(?:e?s)?\\b`, 'i');
  return cue.test(text) ? vi : undefined;
}
