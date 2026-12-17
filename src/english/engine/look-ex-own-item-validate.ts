// Fairness checks for a written extra-book payload, run before the adapter builds it: the
// same one-answer rules the generated items keep (enough distinct choices, the answer once,
// a picture to judge against, words that can share a search grid).
import { lookWordByName } from '../content/look/look-units';
import type { LookExOwnEntry } from '../content/look-ex/look-ex-own-item-types';
import { canShareGrid } from './items/word-search-item';

/** A written payload that could not play fairly is a content bug: fail loudly, never draw it. */
export function validateLookExOwnEntry(entry: LookExOwnEntry): void {
  const bad = (why: string): never => {
    throw new Error(`look-ex own item stage ${entry.stage} ${entry.kind}: ${why}`);
  };
  const distinct = (values: readonly string[]): boolean => new Set(values).size === values.length;
  switch (entry.kind) {
    case 'read-and-answer':
      if (entry.choices.length < 3 || !distinct(entry.choices)) bad('needs 3 distinct choices');
      if (entry.choices.filter((c) => c === entry.answer).length !== 1) bad('answer not once');
      break;
    case 'fill-pattern': {
      const answer = entry.sentence[entry.blankIndex];
      if (entry.options.length < 3 || !distinct(entry.options)) bad('needs 3 distinct options');
      if (entry.options.filter((o) => o === answer).length !== 1) bad('answer not once');
      break;
    }
    case 'true-false':
      if (entry.pictureWords.length < 1) bad('needs a picture to check');
      break;
    case 'color-by-text':
      if (!distinct([entry.color, ...entry.colorDistractors])) bad('a color repeats');
      if (!distinct([entry.object, ...entry.objectDistractors])) bad('an object repeats');
      break;
    case 'match-pairs':
      if (!distinct(entry.words)) bad('a word repeats');
      if (entry.sentences && !distinct(entry.sentences)) bad('a sentence repeats');
      break;
    case 'word-search': {
      if (!distinct(entry.words)) bad('a word repeats');
      const words = entry.words.map((name) => {
        const word = lookWordByName(name);
        if (!word?.picture) bad(`no picture for "${name}"`);
        return word as NonNullable<typeof word>;
      });
      for (let i = 0; i < words.length; i++)
        for (let j = i + 1; j < words.length; j++)
          if (!canShareGrid(words[i] as (typeof words)[number], words[j] as (typeof words)[number]))
            bad(`"${entry.words[i]}" and "${entry.words[j]}" cannot share a grid`);
      break;
    }
    default:
      break;
  }
}
