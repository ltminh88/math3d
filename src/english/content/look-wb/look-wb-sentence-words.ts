// The words a workbook-written sentence may use at its stage: the LOOK words taught by then, or an
// everyday word on the allow-lists below. Content tests check every workbook sentence against it,
// so a word no lesson teaches (a "giraffe") cannot slip in beside the gated bank words.
import { lookWbKnownWordList } from './look-wb-known-words';

/**
 * Glue and everyday words the stage 2–3 sentences already use without a lesson (the precedent the
 * owner accepted when stages 1–3 opened): pronouns, articles, "be"/"have", prepositions and the
 * child's own verbs. The picture carries the meaning; none of them names a picture.
 */
export const EVERYDAY_WORDS_STAGES_2_3: readonly string[] = [
  ...['i', 'we', 'my', 'our', 'a', 'the', 'this', 'is', 'and', 'in', 'with', 'very', 'have'],
  ...['write', 'cut', 'use', 'read', 'open', 'carry', 'need', 'play', 'kick', 'hug', 'ride'],
  ...['long', 'new', 'fast', 'sky'],
];

/**
 * Everyday words the stage 4–21 sentences add in the same way. The content review of stages 4–21
 * listed them as an owner call (natural, the picture carries the meaning; only bank words are
 * gated); they stay allowed until the owner rules otherwise. A new word goes here only with that
 * same call, never to let an untaught noun through.
 */
export const EVERYDAY_WORDS_LATER_STAGES: readonly string[] = [
  ...['she', 'he', 'an', 'are', 'to', 'at', 'on', 'for', 'out', 'after', 'together', 'every'],
  ...['see', 'go', 'like', 'likes', 'love', 'say', 'help', 'wash', 'wave', 'hear', 'smell'],
  ...['sit', 'close', 'look', 'take', 'make', 'please', 'wait', 'can', 'feed', 'pet', 'put'],
  ...['wear', 'drink', 'want', 'find', 'catch', 'give', 'kind', 'sick', 'warm', 'slow'],
  ...['wall', 'people', 'today', 'winter', 'day', 'dinner', 'party', 'home', 'these'],
];

const EARLY_EVERYDAY = new Set(EVERYDAY_WORDS_STAGES_2_3);
const ALL_EVERYDAY = new Set([...EVERYDAY_WORDS_STAGES_2_3, ...EVERYDAY_WORDS_LATER_STAGES]);

/** Lower-case words of a line, without end punctuation. */
export const wordsOf = (line: string): string[] =>
  line
    .toLowerCase()
    .replace(/[.,!?]/g, '')
    .split(/\s+/)
    .filter(Boolean);

/** Each single word of the LOOK words and phrases taught by `stage` ("teddy bear" → teddy, bear). */
function taughtWords(stage: number): Set<string> {
  return new Set(lookWbKnownWordList(stage).flatMap((w) => wordsOf(w.word)));
}

/** The words of `line` that `stage` has neither taught nor allowed as everyday words. */
export function untaughtWordsIn(line: string, stage: number): string[] {
  const taught = taughtWords(stage);
  const everyday = stage >= 4 ? ALL_EVERYDAY : EARLY_EVERYDAY;
  const known = (word: string): boolean =>
    [word, word.replace(/s$/, ''), word.replace(/es$/, '')].some(
      (form) => taught.has(form) || everyday.has(form),
    );
  return wordsOf(line).filter((word) => !known(word));
}
